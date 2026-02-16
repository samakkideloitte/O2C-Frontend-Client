import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { OrderDetail } from '../../core/models/api.models';
import { MoneyPipe } from '../../shared/pipes/currency-format.pipe';
import { LoadingComponent } from '../../shared/components/loading/loading.component';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MoneyPipe, LoadingComponent],
  template: `
    <app-loading [show]="loading" message="Loading order details..." />

    <div *ngIf="order && !loading && !paymentComplete">
      <h1 class="text-2xl font-bold mb-2">Payment for {{ order.orderNumber }}</h1>
      <p class="text-lg mb-6">Amount Due: <strong>{{ order.total | money }}</strong></p>

      <div class="bg-white rounded-xl shadow-sm p-6 max-w-lg">
        <h2 class="font-semibold mb-4">Payment Method</h2>
        <div class="space-y-2 mb-4">
          <label class="flex items-center gap-2 text-sm">
            <input type="radio" [(ngModel)]="method" name="method" value="card" /> Credit/Debit Card
          </label>
          <label class="flex items-center gap-2 text-sm">
            <input type="radio" [(ngModel)]="method" name="method" value="paypal" /> PayPal
          </label>
        </div>

        <div *ngIf="method === 'card'" class="space-y-3 mb-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
            <input type="text" placeholder="4242 4242 4242 4242" [(ngModel)]="cardNumber"
                   class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div class="flex gap-3">
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Expiry</label>
              <input type="text" placeholder="MM/YY" [(ngModel)]="expiry"
                     class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">CVC</label>
              <input type="text" placeholder="123" [(ngModel)]="cvc"
                     class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
        </div>

        <p class="text-red-600 text-sm mb-3" *ngIf="errorMsg">{{ errorMsg }}</p>

        <button (click)="pay()" [disabled]="submitting"
                class="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
          {{ submitting ? 'Processing...' : 'Pay ' + (order.total | money) }}
        </button>
      </div>
    </div>

    <!-- result -->
    <div class="flex justify-center py-16" *ngIf="paymentComplete">
      <div class="bg-white rounded-xl shadow-md p-10 text-center max-w-md">
        <h2 class="text-xl font-bold mb-2" [ngClass]="paymentSuccess ? 'text-green-600' : 'text-red-600'">
          {{ paymentSuccess ? 'Payment Successful' : 'Payment Failed' }}
        </h2>
        <p class="text-gray-600 mb-5" *ngIf="paymentSuccess">Your payment has been captured. Thank you!</p>
        <p class="text-gray-600 mb-5" *ngIf="!paymentSuccess">{{ errorMsg || 'Something went wrong. Please try again.' }}</p>

        <div class="flex gap-3 justify-center">
          <a *ngIf="paymentSuccess" [routerLink]="['/orders', order?.id]"
             class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">View Order</a>
          <button *ngIf="!paymentSuccess" (click)="paymentComplete = false"
                  class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors cursor-pointer">Try Again</button>
          <a routerLink="/orders"
             class="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors">My Orders</a>
        </div>
      </div>
    </div>
  `
})
export class PaymentComponent implements OnInit {
  order: OrderDetail | null = null;
  loading = true;
  method = 'card';
  cardNumber = '';
  expiry = '';
  cvc = '';
  submitting = false;
  paymentComplete = false;
  paymentSuccess = false;
  errorMsg = '';

  private orderId = '';

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private toast: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.orderId = this.route.snapshot.paramMap.get('orderId')!;
    this.api.getOrder(this.orderId).subscribe({
      next: o => { this.order = o; this.loading = false; },
      error: () => { this.loading = false; this.toast.error('Could not load order.'); }
    });
  }

  pay(): void {
    if (!this.order) return;
    this.submitting = true;
    this.errorMsg = '';

    const idempotencyKey = crypto.randomUUID();

    this.api.authorizePayment({
      orderId: this.orderId,
      amount: this.order.total,
      currency: 'INR',
      method: this.method,
      idempotencyKey
    }).subscribe({
      next: authResult => {
        if (authResult.status === 'Failed') {
          this.handleFailure(authResult.failureReason || 'Authorization failed.');
          return;
        }

        const captureKey = crypto.randomUUID();
        this.api.capturePayment(authResult.paymentId, captureKey).subscribe({
          next: captureResult => {
            this.submitting = false;
            this.paymentComplete = true;
            this.paymentSuccess = captureResult.status === 'Captured';
            if (this.paymentSuccess) {
              this.toast.success('Payment captured!');
            } else {
              this.errorMsg = captureResult.failureReason || 'Capture failed.';
            }
          },
          error: (err) => this.handleFailure(err.error?.message || 'Capture failed.')
        });
      },
      error: (err) => this.handleFailure(err.error?.message || 'Payment authorization failed.')
    });
  }

  private handleFailure(msg: string): void {
    this.submitting = false;
    this.paymentComplete = true;
    this.paymentSuccess = false;
    this.errorMsg = msg;
  }
}
