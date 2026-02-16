import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { DashboardData } from '../../../core/models/api.models';
import { MoneyPipe } from '../../../shared/pipes/currency-format.pipe';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MoneyPipe, LoadingComponent],
  template: `
    <h1 class="text-2xl font-bold mb-6">Admin Dashboard</h1>

    <app-loading [show]="loading" />

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4" *ngIf="data && !loading">
      <div class="bg-white rounded-xl shadow-sm p-5 cursor-pointer hover:shadow-md transition-shadow" routerLink="/admin/payments">
        <h3 class="text-xs font-semibold uppercase text-gray-500 mb-3">Payment Failures</h3>
        <span class="text-3xl font-bold text-red-600">{{ data.paymentFailures }}</span>
      </div>
      <div class="bg-white rounded-xl shadow-sm p-5 cursor-pointer hover:shadow-md transition-shadow" routerLink="/admin/orders">
        <h3 class="text-xs font-semibold uppercase text-gray-500 mb-3">Orders Pending Too Long</h3>
        <span class="text-3xl font-bold text-amber-600">{{ data.ordersPendingTooLong }}</span>
      </div>
      <div class="bg-white rounded-xl shadow-sm p-5 cursor-pointer hover:shadow-md transition-shadow" routerLink="/admin/shipments">
        <h3 class="text-xs font-semibold uppercase text-gray-500 mb-3">Shipments Stuck</h3>
        <span class="text-3xl font-bold text-amber-600">{{ data.shipmentsStuck }}</span>
      </div>

      <div class="bg-white rounded-xl shadow-sm p-5">
        <h3 class="text-xs font-semibold uppercase text-gray-500 mb-3">Orders (Last Hour)</h3>
        <span class="text-3xl font-bold">{{ data.ordersLastHour }}</span>
      </div>
      <div class="bg-white rounded-xl shadow-sm p-5">
        <h3 class="text-xs font-semibold uppercase text-gray-500 mb-3">Orders (Last 24h)</h3>
        <span class="text-3xl font-bold">{{ data.ordersLastDay }}</span>
      </div>
      <div class="bg-white rounded-xl shadow-sm p-5">
        <h3 class="text-xs font-semibold uppercase text-gray-500 mb-3">Revenue (Last 24h)</h3>
        <span class="text-3xl font-bold">{{ data.revenueLastDay | money }}</span>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  data: DashboardData | null = null;
  loading = true;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getDashboard().subscribe({
      next: d => { this.data = d; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }
}
