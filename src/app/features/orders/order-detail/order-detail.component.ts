import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { OrderDetail } from '../../../core/models/api.models';
import { MoneyPipe } from '../../../shared/pipes/currency-format.pipe';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MoneyPipe, StatusBadgeComponent, LoadingComponent],
  template: `
    <app-loading [show]="loading" />

    <div *ngIf="order && !loading">
      <div class="text-sm text-gray-500 mb-3">
        <a routerLink="/orders" class="text-blue-600 hover:underline">My Orders</a>
        <span class="mx-1">/</span>
        <span>{{ order.orderNumber }}</span>
      </div>

      <div class="flex items-center gap-3 mb-6">
        <h1 class="text-2xl font-bold">{{ order.orderNumber }}</h1>
        <app-status-badge [status]="order.status" />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
        <div class="bg-white rounded-xl shadow-sm p-5">
          <h2 class="font-semibold mb-3">Items</h2>
          <table class="w-full mb-4">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="text-left py-2 px-2 text-xs uppercase text-gray-500 font-semibold">Product</th>
                <th class="text-left py-2 px-2 text-xs uppercase text-gray-500 font-semibold">Qty</th>
                <th class="text-left py-2 px-2 text-xs uppercase text-gray-500 font-semibold">Price</th>
                <th class="text-left py-2 px-2 text-xs uppercase text-gray-500 font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let l of order.lines" class="border-b border-slate-100">
                <td class="py-2 px-2 text-sm">{{ l.productName }} <span class="text-gray-400">({{ l.sku }})</span></td>
                <td class="py-2 px-2 text-sm">{{ l.quantity }}</td>
                <td class="py-2 px-2 text-sm">{{ l.unitPrice | money }}</td>
                <td class="py-2 px-2 text-sm">{{ l.lineTotal | money }}</td>
              </tr>
            </tbody>
          </table>
          <div class="border-t border-gray-200 pt-3 space-y-1">
            <div class="flex justify-between text-sm"><span>Subtotal</span><span>{{ order.subtotal | money }}</span></div>
            <div class="flex justify-between text-sm"><span>Shipping ({{ order.deliveryOption }})</span><span>{{ order.shippingCost | money }}</span></div>
            <div *ngIf="order.discount > 0" class="flex justify-between text-sm"><span>Discount</span><span>-{{ order.discount | money }}</span></div>
            <div class="flex justify-between font-bold text-base border-t border-gray-200 pt-2 mt-1"><span>Total</span><span>{{ order.total | money }}</span></div>
          </div>
        </div>

        <div class="space-y-4">
          <div class="bg-white rounded-xl shadow-sm p-5">
            <h2 class="font-semibold mb-2">Shipping</h2>
            <p class="text-sm text-gray-600">{{ order.shippingName }}</p>
            <p class="text-sm text-gray-600">{{ order.shippingAddress }}<br/>{{ order.shippingCity }}, {{ order.shippingPostcode }}<br/>{{ order.shippingCountry }}</p>
          </div>

          <div class="bg-white rounded-xl shadow-sm p-5" *ngIf="order.latestPayment">
            <h2 class="font-semibold mb-2">Payment</h2>
            <p class="text-sm">Status: <app-status-badge [status]="order.latestPayment.status" /></p>
            <p class="text-sm mt-1">Amount: {{ order.latestPayment.amount | money }}</p>
          </div>

          <div class="bg-white rounded-xl shadow-sm p-5" *ngIf="order.latestShipment">
            <h2 class="font-semibold mb-2">Shipment</h2>
            <p class="text-sm">Status: <app-status-badge [status]="order.latestShipment.status" /></p>
            <p class="text-sm mt-1" *ngIf="order.latestShipment.trackingNumber">Tracking: {{ order.latestShipment.trackingNumber }}</p>
            <a [routerLink]="['/orders', order.id, 'track']" class="text-blue-600 hover:underline text-sm mt-1 inline-block">Track Delivery</a>
          </div>

          <a *ngIf="!order.latestPayment || order.latestPayment.status === 'Pending'"
             [routerLink]="['/pay', order.id]"
             class="block text-center py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
            Pay Now
          </a>
        </div>
      </div>
    </div>
  `
})
export class OrderDetailComponent implements OnInit {
  order: OrderDetail | null = null;
  loading = true;

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('orderId')!;
    this.api.getOrder(id).subscribe({
      next: o => { this.order = o; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }
}
