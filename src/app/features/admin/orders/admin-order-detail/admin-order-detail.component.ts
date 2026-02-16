import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';
import { ToastService } from '../../../../core/services/toast.service';
import { OrderDetail } from '../../../../core/models/api.models';
import { MoneyPipe } from '../../../../shared/pipes/currency-format.pipe';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingComponent } from '../../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-admin-order-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MoneyPipe, StatusBadgeComponent, ConfirmDialogComponent, LoadingComponent],
  template: `
    <app-loading [show]="loading" />

    <div *ngIf="order && !loading">
      <div class="text-sm text-gray-500 mb-3">
        <a routerLink="/admin/orders" class="text-blue-600 hover:underline">Orders</a>
        <span class="mx-1">/</span>
        <span>{{ order.orderNumber }}</span>
      </div>

      <div class="flex items-center gap-3 mb-6">
        <h1 class="text-2xl font-bold">{{ order.orderNumber }}</h1>
        <app-status-badge [status]="order.status" />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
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
            <div class="flex justify-between text-sm"><span>Shipping</span><span>{{ order.shippingCost | money }}</span></div>
            <div class="flex justify-between font-bold border-t border-gray-200 pt-2 mt-1"><span>Total</span><span>{{ order.total | money }}</span></div>
          </div>
        </div>

        <div class="space-y-4">
          <div class="bg-white rounded-xl shadow-sm p-5">
            <h2 class="font-semibold mb-2">Shipping</h2>
            <p class="text-sm text-gray-600">{{ order.shippingName }}<br/>
               {{ order.shippingAddress }}, {{ order.shippingCity }}<br/>
               {{ order.shippingPostcode }}, {{ order.shippingCountry }}</p>
            <p class="text-sm text-gray-600 mt-1">Contact: {{ order.contactEmail }}</p>
          </div>

          <div class="bg-white rounded-xl shadow-sm p-5">
            <h2 class="font-semibold mb-3">Admin Actions</h2>
            <div class="mb-3">
              <label class="block text-sm font-medium text-gray-700 mb-1">Action</label>
              <select [(ngModel)]="actionType"
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
                <option value="cancel">Cancel Order</option>
                <option value="hold">Put On Hold</option>
                <option value="release">Release (back to Processing)</option>
                <option value="note">Add Note Only</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="block text-sm font-medium text-gray-700 mb-1">Reason (required)</label>
              <textarea [(ngModel)]="reason" rows="2" placeholder="Why are you taking this action?"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
            </div>
            <div class="mb-3">
              <label class="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
              <textarea [(ngModel)]="notes" rows="2" placeholder="Additional context..."
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
            </div>
            <button (click)="showConfirm = true" [disabled]="!reason.trim()"
                    class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
              Execute Action
            </button>
          </div>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [open]="showConfirm"
      title="Confirm Admin Action"
      [message]="'Are you sure you want to ' + actionType + ' this order?'"
      confirmLabel="Execute"
      (confirm)="executeAction()"
      (cancel)="showConfirm = false"
    />
  `
})
export class AdminOrderDetailComponent implements OnInit {
  order: OrderDetail | null = null;
  loading = true;
  actionType = 'cancel';
  reason = '';
  notes = '';
  showConfirm = false;

  private orderId = '';

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.orderId = this.route.snapshot.paramMap.get('orderId')!;
    this.loadOrder();
  }

  loadOrder(): void {
    this.api.getAdminOrder(this.orderId).subscribe({
      next: o => { this.order = o; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  executeAction(): void {
    this.showConfirm = false;
    this.api.adminOrderAction(this.orderId, this.actionType, this.reason, this.notes).subscribe({
      next: () => {
        this.toast.success('Action "' + this.actionType + '" completed.');
        this.reason = '';
        this.notes = '';
        this.loadOrder();
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Action failed.');
      }
    });
  }
}
