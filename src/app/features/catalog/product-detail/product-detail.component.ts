import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';
import { CatalogDetail } from '../../../core/models/api.models';
import { MoneyPipe } from '../../../shared/pipes/currency-format.pipe';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MoneyPipe, LoadingComponent],
  template: `
    <app-loading [show]="loading" message="Loading product..." />

    <div *ngIf="product && !loading">
      <div class="text-sm text-gray-500 mb-5">
        <a routerLink="/catalog" class="text-blue-600 hover:underline">Catalog</a>
        <span class="mx-1">/</span>
        <span>{{ product.name }}</span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div class="bg-slate-50 rounded-xl p-8 flex items-center justify-center">
          <img [src]="product.imageUrl" [alt]="product.name"
               class="max-w-full max-h-[350px] object-contain"
               onerror="this.src='https://placehold.co/400x300?text=No+Image'" />
        </div>
        <div>
          <span class="text-xs font-semibold text-blue-600 uppercase tracking-wider">{{ product.category }}</span>
          <h1 class="text-2xl font-bold mt-2 mb-1">{{ product.name }}</h1>
          <p class="text-sm text-gray-400 mb-2">SKU: {{ product.sku }}</p>
          <p class="text-3xl font-bold my-4">{{ product.price | money }}</p>
          <p class="text-gray-600 leading-relaxed mb-5">{{ product.description }}</p>

          <div class="font-medium mb-5" [ngClass]="product.inStock ? 'text-green-600' : 'text-red-600'">
            {{ product.inStock ? product.stockQty + ' available' : 'Currently out of stock' }}
          </div>

          <div class="flex gap-3 items-center" *ngIf="product.inStock">
            <div class="flex border border-gray-300 rounded-lg overflow-hidden">
              <button (click)="qty = qty > 1 ? qty - 1 : 1"
                      class="w-9 h-9 bg-slate-50 hover:bg-slate-100 text-lg cursor-pointer">-</button>
              <input type="number" [(ngModel)]="qty" min="1" [max]="product.stockQty"
                     class="w-12 text-center border-x border-gray-300 text-sm focus:outline-none" />
              <button (click)="qty = qty < product.stockQty ? qty + 1 : qty"
                      class="w-9 h-9 bg-slate-50 hover:bg-slate-100 text-lg cursor-pointer">+</button>
            </div>
            <button (click)="addToCart()"
                    class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors cursor-pointer">
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="text-center py-16" *ngIf="!loading && !product">
      <h2 class="text-xl font-semibold mb-2">Product Not Found</h2>
      <p class="text-gray-500 mb-4">The product you're looking for doesn't exist or has been removed.</p>
      <a routerLink="/catalog"
         class="inline-block px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
        Back to Catalog
      </a>
    </div>
  `
})
export class ProductDetailComponent implements OnInit {
  product: CatalogDetail | null = null;
  loading = true;
  qty = 1;

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private cart: CartService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    const sku = this.route.snapshot.paramMap.get('sku')!;
    this.api.getProduct(sku).subscribe({
      next: p => { this.product = p; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  addToCart(): void {
    if (!this.product) return;
    this.cart.addItem(this.product, this.qty);
    this.toast.success(this.product.name + ' x' + this.qty + ' added to cart.');
  }
}
