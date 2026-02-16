import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';
import { OrderSummary } from '../../../../core/models/api.models';
import { MoneyPipe } from '../../../../shared/pipes/currency-format.pipe';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { LoadingComponent } from '../../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-admin-order-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MoneyPipe, StatusBadgeComponent, LoadingComponent],
  template: `
    <h1 class="text-2xl font-bold mb-4">Admin — Orders</h1>

    <div class="flex flex-wrap gap-3 mb-4">
      <input type="text" [(ngModel)]="search" placeholder="Order #, customer email..."
             (keyup.enter)="load()"
             class="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <select [(ngModel)]="statusFilter" (ngModelChange)="load()"
              class="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
        <option value="">All Statuses</option>
        <option value="Accepted">Accepted</option>
        <option value="Processing">Processing</option>
        <option value="Paid">Paid</option>
        <option value="Shipped">Shipped</option>
        <option value="Cancelled">Cancelled</option>
        <option value="OnHold">On Hold</option>
      </select>
      <button (click)="load()"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors cursor-pointer">
        Search
      </button>
    </div>

    <app-loading [show]="loading" />

    <div class="bg-white rounded-xl shadow-sm overflow-hidden" *ngIf="!loading && orders.length > 0">
      <table class="w-full">
        <thead>
          <tr class="border-b border-gray-200 bg-slate-50">
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Order</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Status</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Total</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let o of orders" class="border-b border-slate-100 hover:bg-slate-50 transition-colors">
            <td class="py-3 px-4"><a [routerLink]="['/admin/orders', o.id]" class="text-blue-600 hover:underline text-sm font-medium">{{ o.orderNumber }}</a></td>
            <td class="py-3 px-4"><app-status-badge [status]="o.status" /></td>
            <td class="py-3 px-4 text-sm">{{ o.total | money }}</td>
            <td class="py-3 px-4 text-sm text-gray-500">{{ o.createdAt | date:'mediumDate' }}</td>
            <td class="py-3 px-4"><a [routerLink]="['/admin/orders', o.id]" class="text-blue-600 hover:underline text-sm">View</a></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="text-center py-10 text-gray-500" *ngIf="!loading && orders.length === 0">
      <p>No orders match your search.</p>
    </div>

    <div class="flex items-center justify-center gap-4 mt-5" *ngIf="totalCount > pageSize">
      <button (click)="goToPage(page - 1)" [disabled]="page <= 1"
              class="px-4 py-1.5 border border-gray-300 rounded-lg bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">Previous</button>
      <span class="text-sm text-gray-600">Page {{ page }}</span>
      <button (click)="goToPage(page + 1)" [disabled]="orders.length < pageSize"
              class="px-4 py-1.5 border border-gray-300 rounded-lg bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">Next</button>
    </div>
  `
})
export class AdminOrderListComponent implements OnInit {
  orders: OrderSummary[] = [];
  loading = true;
  search = '';
  statusFilter = '';
  page = 1;
  pageSize = 20;
  totalCount = 0;

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.api.searchOrders({
      search: this.search || null,
      status: this.statusFilter || null,
      page: this.page,
      pageSize: this.pageSize
    }).subscribe({
      next: res => { this.orders = res.items; this.totalCount = res.totalCount; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  goToPage(p: number): void { this.page = p; this.load(); }
}
