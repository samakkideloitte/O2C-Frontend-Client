import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';
import { CatalogItem } from '../../../core/models/api.models';
import { MoneyPipe } from '../../../shared/pipes/currency-format.pipe';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MoneyPipe, LoadingComponent],
  template: `
    <!-- filters -->
    <div class="flex flex-wrap gap-3 items-center mb-6">
      <input type="text" [(ngModel)]="search" (ngModelChange)="onSearchChange($event)"
             placeholder="Search products..."
             class="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />

      <select [(ngModel)]="category" (ngModelChange)="loadProducts()"
              class="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
        <option value="">All Categories</option>
        <option value="Electronics">Electronics</option>
        <option value="Accessories">Accessories</option>
        <option value="Furniture">Furniture</option>
      </select>

      <select [(ngModel)]="priceFilter" (ngModelChange)="loadProducts()"
              class="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
        <option value="">Any Price</option>
        <option value="0-50">Under Rs.50</option>
        <option value="50-100">Rs.50 - Rs.100</option>
        <option value="100-500">Rs.100 - Rs.500</option>
        <option value="500-9999">Rs.500+</option>
      </select>

      <label class="flex items-center gap-1.5 text-sm text-gray-600">
        <input type="checkbox" [(ngModel)]="inStockOnly" (ngModelChange)="loadProducts()"
               class="rounded border-gray-300" />
        In stock only
      </label>
    </div>

    <app-loading [show]="loading" message="Loading products..." />

    <!-- product grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5" *ngIf="!loading">
      <div *ngFor="let product of products"
           class="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
        <a [routerLink]="['/catalog', product.sku]" class="flex-1">
          <div class="bg-slate-50 p-4 flex items-center justify-center h-44">
            <img [src]="product.imageUrl" [alt]="product.name"
                 class="max-h-36 object-contain"
                 onerror="this.src='https://placehold.co/240x180?text=No+Image'" />
          </div>
          <div class="p-4">
            <span class="text-xs font-semibold text-blue-600 uppercase tracking-wide">{{ product.category }}</span>
            <h3 class="text-sm font-semibold mt-1 mb-2 text-gray-900">{{ product.name }}</h3>
            <p class="text-lg font-bold text-gray-900">{{ product.price | money }}</p>
            <p class="text-xs mt-1" [ngClass]="product.inStock ? 'text-green-600' : 'text-red-600'">
              {{ product.inStock ? product.stockQty + ' in stock' : 'Out of stock' }}
            </p>
          </div>
        </a>
        <div class="px-4 pb-4">
          <button (click)="addToCart(product)" [disabled]="!product.inStock"
                  class="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed cursor-pointer">
            {{ product.inStock ? 'Add to Cart' : 'Unavailable' }}
          </button>
        </div>
      </div>
    </div>

    <div class="text-center py-10 text-gray-400" *ngIf="!loading && products.length === 0">
      <p>No products match your search.</p>
    </div>

    <!-- pagination -->
    <div class="flex items-center justify-center gap-4 mt-6" *ngIf="totalCount > pageSize">
      <button (click)="goToPage(page - 1)" [disabled]="page <= 1"
              class="px-4 py-1.5 border border-gray-300 rounded-lg bg-white text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
        Previous
      </button>
      <span class="text-sm text-gray-600">Page {{ page }} of {{ totalPages }}</span>
      <button (click)="goToPage(page + 1)" [disabled]="page >= totalPages"
              class="px-4 py-1.5 border border-gray-300 rounded-lg bg-white text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
        Next
      </button>
    </div>
  `
})
export class ProductListComponent implements OnInit {
  products: CatalogItem[] = [];
  loading = true;
  search = '';
  category = '';
  priceFilter = '';
  inStockOnly = false;
  page = 1;
  pageSize = 20;
  totalCount = 0;

  private searchSubject = new Subject<string>();

  constructor(
    private api: ApiService,
    private cart: CartService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(350),
      distinctUntilChanged()
    ).subscribe(() => {
      this.page = 1;
      this.loadProducts();
    });

    this.loadProducts();
  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  onSearchChange(term: string): void {
    this.searchSubject.next(term);
  }

  loadProducts(): void {
    this.loading = true;
    const [minPrice, maxPrice] = this.parsePriceRange();

    this.api.browseCatalog({
      search: this.search || null,
      category: this.category || null,
      minPrice,
      maxPrice,
      inStock: this.inStockOnly ? true : null,
      page: this.page,
      pageSize: this.pageSize
    }).subscribe({
      next: res => {
        this.products = res.items;
        this.totalCount = res.totalCount;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.toast.error('Failed to load products.');
      }
    });
  }

  addToCart(product: CatalogItem): void {
    this.cart.addItem(product);
    this.toast.success(product.name + ' added to cart.');
  }

  goToPage(p: number): void {
    this.page = p;
    this.loadProducts();
  }

  private parsePriceRange(): [number | null, number | null] {
    if (!this.priceFilter) return [null, null];
    const [min, max] = this.priceFilter.split('-').map(Number);
    return [min, max];
  }
}
