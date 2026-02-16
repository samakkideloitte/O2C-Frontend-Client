import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { OrderSummary } from '../../../core/models/api.models';
import { MoneyPipe } from '../../../shared/pipes/currency-format.pipe';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MoneyPipe, StatusBadgeComponent, LoadingComponent],
  template: `
    <h1 class="text-2xl font-bold mb-4">My Orders</h1>

    <div class="mb-4">
      <select [(ngModel)]="statusFilter" (ngModelChange)="load()"
              class="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
        <option value="">All Statuses</option>
        <option value="Accepted">Accepted</option>
        <option value="Paid">Paid</option>
        <option value="Shipped">Shipped</option>
        <option value="Delivered">Delivered</option>
        <option value="Cancelled">Cancelled</option>
      </select>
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
            <td class="py-3 px-4"><a [routerLink]="['/orders', o.id]" class="text-blue-600 hover:underline text-sm font-medium">{{ o.orderNumber }}</a></td>
            <td class="py-3 px-4"><app-status-badge [status]="o.status" /></td>
            <td class="py-3 px-4 text-sm">{{ o.total | money }}</td>
            <td class="py-3 px-4 text-sm text-gray-500">{{ o.createdAt | date:'mediumDate' }}</td>
            <td class="py-3 px-4"><a [routerLink]="['/orders', o.id]" class="text-blue-600 hover:underline text-sm">View</a></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="text-center py-10 text-gray-500" *ngIf="!loading && orders.length === 0">
      <p>No orders yet. <a routerLink="/catalog" class="text-blue-600 hover:underline">Start shopping!</a></p>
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
export class OrderListComponent implements OnInit {
  orders: OrderSummary[] = [];
  loading = true;
  statusFilter = '';
  page = 1;
  pageSize = 20;
  totalCount = 0;

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.api.getOrderHistory({
      status: this.statusFilter || null,
      page: this.page,
      pageSize: this.pageSize
    }).subscribe({
      next: res => {
        this.orders = res.items;
        this.totalCount = res.totalCount;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  goToPage(p: number): void {
    this.page = p;
    this.load();
  }
}
