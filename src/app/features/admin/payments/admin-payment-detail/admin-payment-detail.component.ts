import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';
import { ToastService } from '../../../../core/services/toast.service';
import { PaymentDetail } from '../../../../core/models/api.models';
import { MoneyPipe } from '../../../../shared/pipes/currency-format.pipe';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingComponent } from '../../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-admin-payment-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MoneyPipe, StatusBadgeComponent, ConfirmDialogComponent, LoadingComponent],
  template: `
    <app-loading [show]="loading" />

    <div *ngIf="payment && !loading">
      <div class="text-sm text-gray-500 mb-3">
        <a routerLink="/admin/payments" class="text-blue-600 hover:underline">Payments</a>
        <span class="mx-1">/</span>
        <span>{{ payment.id | slice:0:8 }}</span>
      </div>

      <div class="flex items-center gap-3 mb-6">
        <h1 class="text-2xl font-bold">Payment Details</h1>
        <app-status-badge [status]="payment.status" />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white rounded-xl shadow-sm p-5">
          <h2 class="font-semibold mb-4">Payment Info</h2>
          <dl class="grid grid-cols-[140px_1fr] gap-x-3 gap-y-1.5 text-sm">
            <dt class="font-medium text-gray-500">Amount</dt>         <dd>{{ payment.amount | money }}</dd>
            <dt class="font-medium text-gray-500">Currency</dt>       <dd>{{ payment.currency }}</dd>
            <dt class="font-medium text-gray-500">Method</dt>         <dd>{{ payment.method }}</dd>
            <dt class="font-medium text-gray-500">Status</dt>         <dd>{{ payment.status }}</dd>
            <dt class="font-medium text-gray-500">Failure Reason</dt> <dd>{{ payment.failureReason || '—' }}</dd>
            <dt class="font-medium text-gray-500">Refunded</dt>       <dd>{{ payment.refundedAmount | money }}</dd>
            <dt class="font-medium text-gray-500">Created</dt>        <dd>{{ payment.createdAt | date:'medium' }}</dd>
            <dt class="font-medium text-gray-500">Updated</dt>        <dd>{{ payment.updatedAt | date:'medium' }}</dd>
          </dl>
          <a [routerLink]="['/admin/orders', payment.orderId]" class="text-blue-600 hover:underline text-sm inline-block mt-3">View Order</a>
        </div>

        <div class="bg-white rounded-xl shadow-sm p-5" *ngIf="canRefund">
          <h2 class="font-semibold mb-3">Issue Refund</h2>
          <p class="text-xs text-gray-500 mb-3">Max refundable: {{ maxRefundable | money }}</p>
          <div class="mb-3">
            <label class="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <input type="number" [(ngModel)]="refundAmount" [max]="maxRefundable" step="0.01" min="0.01"
                   class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div class="mb-3">
            <label class="block text-sm font-medium text-gray-700 mb-1">Reason Code</label>
            <select [(ngModel)]="refundReason"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
              <option value="customer_request">Customer Request</option>
              <option value="defective">Defective Product</option>
              <option value="wrong_item">Wrong Item Shipped</option>
              <option value="not_delivered">Not Delivered</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="mb-3">
            <label class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea [(ngModel)]="refundNotes" rows="2"
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
          </div>
          <button (click)="showConfirm = true"
                  [disabled]="refundAmount <= 0 || refundAmount > maxRefundable"
                  class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
            Issue Refund
          </button>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [open]="showConfirm"
      title="Confirm Refund"
      [message]="'Refund ' + (refundAmount | money) + ' to the customer?'"
      confirmLabel="Refund"
      (confirm)="executeRefund()"
      (cancel)="showConfirm = false"
    />
  `
})
export class AdminPaymentDetailComponent implements OnInit {
  payment: PaymentDetail | null = null;
  loading = true;
  refundAmount = 0;
  refundReason = 'customer_request';
  refundNotes = '';
  showConfirm = false;

  private paymentId = '';

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.paymentId = this.route.snapshot.paramMap.get('paymentId')!;
    this.loadPayment();
  }

  get canRefund(): boolean {
    if (!this.payment) return false;
    return this.payment.status === 'Captured' || this.payment.status === 'PartiallyRefunded';
  }

  get maxRefundable(): number {
    if (!this.payment) return 0;
    return this.payment.amount - this.payment.refundedAmount;
  }

  loadPayment(): void {
    this.api.getAdminPayment(this.paymentId).subscribe({
      next: p => {
        this.payment = p;
        this.refundAmount = this.maxRefundable;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  executeRefund(): void {
    this.showConfirm = false;
    const idempotencyKey = crypto.randomUUID();

    this.api.refundPayment(this.paymentId, {
      amount: this.refundAmount,
      reasonCode: this.refundReason,
      notes: this.refundNotes,
      idempotencyKey
    }).subscribe({
      next: () => {
        this.toast.success('Refund processed.');
        this.loadPayment();
      },
      error: err => { this.toast.error(err.error?.message || 'Refund failed.'); }
    });
  }
}
