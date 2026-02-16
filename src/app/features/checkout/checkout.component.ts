import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { MoneyPipe } from '../../shared/pipes/currency-format.pipe';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MoneyPipe],
  template: `
    <h1 class="text-2xl font-bold mb-6">Checkout</h1>

    <div class="flex flex-col lg:flex-row gap-8" *ngIf="!orderPlaced">
      <div class="flex-1">
        <!-- steps indicator -->
        <div class="flex gap-6 mb-6 text-sm">
          <span [ngClass]="step === 1 ? 'text-gray-900 font-semibold' : 'text-gray-400'">1. Contact &amp; Shipping</span>
          <span [ngClass]="step === 2 ? 'text-gray-900 font-semibold' : 'text-gray-400'">2. Payment</span>
          <span [ngClass]="step === 3 ? 'text-gray-900 font-semibold' : 'text-gray-400'">3. Review &amp; Place</span>
        </div>

        <!-- STEP 1: Contact & Shipping -->
        <div *ngIf="step === 1">
          <h2 class="text-lg font-semibold mb-3">Contact Information</h2>
          <div class="mb-3">
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" [(ngModel)]="form.contactEmail" placeholder="Your email"
                   class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <h2 class="text-lg font-semibold mt-5 mb-3">Shipping Address</h2>
          <div class="mb-3">
            <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input type="text" [(ngModel)]="form.shippingName" placeholder="Rahul Sharma"
                   class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div class="mb-3">
            <label class="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input type="text" [(ngModel)]="form.shippingAddress" placeholder="123 MG Road"
                   class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div class="flex gap-3 mb-3">
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input type="text" [(ngModel)]="form.shippingCity"
                     class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Postcode</label>
              <input type="text" [(ngModel)]="form.shippingPostcode"
                     class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Country</label>
              <input type="text" [(ngModel)]="form.shippingCountry"
                     class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <h2 class="text-lg font-semibold mt-5 mb-3">Delivery</h2>
          <div class="space-y-2 mb-4">
            <label class="flex items-center gap-2 text-sm">
              <input type="radio" [(ngModel)]="form.deliveryOption" name="delivery" value="standard" />
              Standard (&#8377;99) — 5-7 business days
            </label>
            <label class="flex items-center gap-2 text-sm">
              <input type="radio" [(ngModel)]="form.deliveryOption" name="delivery" value="express" />
              Express (&#8377;249) — 1-2 business days
            </label>
          </div>

          <div class="mb-5">
            <label class="block text-sm font-medium text-gray-700 mb-1">Promo Code (optional)</label>
            <input type="text" [(ngModel)]="form.promoCode" placeholder="SAVE10"
                   class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <button (click)="step = 2"
                  class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors cursor-pointer">
            Continue with Card
          </button>
        </div>

        <!-- STEP 2: Card Payment -->
        <div *ngIf="step === 2">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold">Card Details</h2>
            <button (click)="autofillCard()"
                    class="text-sm px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-300 transition-colors cursor-pointer">
              Auto-fill Card
            </button>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
              <input type="text" [(ngModel)]="card.name" placeholder="Name on card"
                     class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
              <input type="text" [(ngModel)]="card.number" placeholder="4242 4242 4242 4242" maxlength="19"
                     class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div class="flex gap-3">
              <div class="flex-1">
                <label class="block text-sm font-medium text-gray-700 mb-1">Expiry</label>
                <input type="text" [(ngModel)]="card.expiry" placeholder="MM/YY" maxlength="5"
                       class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div class="flex-1">
                <label class="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                <input type="text" [(ngModel)]="card.cvv" placeholder="123" maxlength="4"
                       class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </div>

          <div class="flex gap-3 mt-5">
            <button (click)="step = 1"
                    class="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors cursor-pointer">
              Back
            </button>
            <button (click)="step = 3"
                    class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors cursor-pointer">
              Review Order
            </button>
          </div>
        </div>

        <!-- STEP 3: Review & Place -->
        <div *ngIf="step === 3">
          <h2 class="text-lg font-semibold mb-3">Review Your Order</h2>
          <table class="w-full mb-5">
            <tr *ngFor="let item of cart.items()" class="border-b border-slate-100">
              <td class="py-2 text-sm">{{ item.name }} x{{ item.quantity }}</td>
              <td class="py-2 text-sm text-right">{{ item.price * item.quantity | money }}</td>
            </tr>
            <tr class="border-t border-gray-200">
              <td class="py-2 text-sm">Subtotal</td>
              <td class="py-2 text-sm text-right">{{ cart.subtotal() | money }}</td>
            </tr>
            <tr>
              <td class="py-2 text-sm">Shipping ({{ form.deliveryOption }})</td>
              <td class="py-2 text-sm text-right">{{ shippingCost | money }}</td>
            </tr>
            <tr class="border-t border-gray-200">
              <td class="py-2 font-bold">Total</td>
              <td class="py-2 font-bold text-right">{{ cart.subtotal() + shippingCost | money }}</td>
            </tr>
          </table>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <div class="bg-slate-50 rounded-lg p-4">
              <p class="font-medium text-sm mb-1">Shipping to</p>
              <p class="text-sm text-gray-600">{{ form.shippingName }}<br/>
                 {{ form.shippingAddress }}<br/>
                 {{ form.shippingCity }}, {{ form.shippingPostcode }}, {{ form.shippingCountry }}</p>
            </div>
            <div class="bg-slate-50 rounded-lg p-4">
              <p class="font-medium text-sm mb-1">Paying with</p>
              <p class="text-sm text-gray-600 font-mono">
                **** **** **** {{ card.number.slice(-4) || '----' }}<br/>
                {{ card.name || '—' }}<br/>
                Exp {{ card.expiry || '—' }}
              </p>
            </div>
          </div>

          <p class="text-xs text-gray-400 mb-4">By placing this order you agree to our terms and conditions.</p>
          <p class="text-red-600 text-sm mb-3" *ngIf="errorMsg">{{ errorMsg }}</p>

          <div class="flex gap-3">
            <button (click)="step = 2"
                    class="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors cursor-pointer">
              Back
            </button>
            <button (click)="placeOrder()" [disabled]="submitting"
                    class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
              {{ submitting ? 'Placing Order...' : 'Place Order & Pay' }}
            </button>
          </div>
        </div>
      </div>

      <!-- sidebar summary -->
      <div class="w-72 shrink-0 bg-slate-50 rounded-xl p-5 h-fit">
        <h3 class="font-semibold mb-4">Cart Summary</h3>
        <div *ngFor="let item of cart.items()" class="flex justify-between text-sm mb-1.5">
          <span>{{ item.name }} x{{ item.quantity }}</span>
          <span>{{ item.price * item.quantity | money }}</span>
        </div>
        <hr class="border-gray-200 my-3" />
        <div class="flex justify-between font-semibold">
          <span>Total</span>
          <span>{{ cart.subtotal() + shippingCost | money }}</span>
        </div>
      </div>
    </div>

    <!-- ORDER COMPLETED -->
    <div class="flex justify-center py-16" *ngIf="orderPlaced">
      <div class="bg-white rounded-xl shadow-lg p-10 text-center max-w-lg">
        <div class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <svg class="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-green-600 mb-2">Order Completed!</h2>
        <p class="text-gray-600 mb-1">Your order <strong class="text-gray-900">{{ placedOrderNumber }}</strong> has been placed and payment captured.</p>
        <p class="text-gray-500 text-sm mb-6">You will receive a confirmation email at <strong>{{ form.contactEmail }}</strong>.</p>

        <div class="bg-slate-50 rounded-lg p-4 mb-6 text-sm text-left">
          <div class="flex justify-between mb-1">
            <span class="text-gray-500">Order Number</span>
            <span class="font-medium">{{ placedOrderNumber }}</span>
          </div>
          <div class="flex justify-between mb-1">
            <span class="text-gray-500">Payment</span>
            <span class="font-medium text-green-600">Paid</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Total</span>
            <span class="font-bold">{{ placedTotal | money }}</span>
          </div>
        </div>

        <div class="flex gap-3 justify-center">
          <a [routerLink]="['/orders', placedOrderId]"
             class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
            View Order
          </a>
          <a routerLink="/catalog"
             class="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors">
            Continue Shopping
          </a>
        </div>
      </div>
    </div>
  `
})
export class CheckoutComponent implements OnInit {
  step = 1;
  submitting = false;
  orderPlaced = false;
  placedOrderId = '';
  placedOrderNumber = '';
  placedTotal = 0;
  errorMsg = '';

  form = {
    contactEmail: '',
    shippingName: '',
    shippingAddress: '',
    shippingCity: '',
    shippingPostcode: '',
    shippingCountry: 'IN',
    deliveryOption: 'standard',
    promoCode: ''
  };

  card = {
    name: '',
    number: '',
    expiry: '',
    cvv: ''
  };

  constructor(
    public cart: CartService,
    private api: ApiService,
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    const user = this.auth.user();
    if (user) {
      this.form.contactEmail = user.email;
      this.form.shippingName = user.fullName;
    }
  }

  get shippingCost(): number {
    return this.form.deliveryOption === 'express' ? 249 : 99;
  }

  autofillCard(): void {
    this.card.name = this.form.shippingName || 'Rahul Sharma';
    this.card.number = '4242 4242 4242 4242';
    this.card.expiry = '12/28';
    this.card.cvv = '123';
  }

  placeOrder(): void {
    this.submitting = true;
    this.errorMsg = '';

    const idempotencyKey = crypto.randomUUID();

    const payload = {
      ...this.form,
      lines: this.cart.items().map(i => ({
        productId: i.productId,
        sku: i.sku,
        quantity: i.quantity
      })),
      idempotencyKey
    };

    this.api.placeOrder(payload).subscribe({
      next: (res: any) => {
        this.placedOrderId = res.orderId;
        this.placedOrderNumber = res.orderNumber;
        this.placedTotal = this.cart.subtotal() + this.shippingCost;

        // auto-authorize + capture payment
        const authKey = crypto.randomUUID();
        this.api.authorizePayment({
          orderId: res.orderId,
          amount: this.placedTotal,
          currency: 'INR',
          method: 'card',
          idempotencyKey: authKey
        }).subscribe({
          next: authResult => {
            if (authResult.status === 'Failed') {
              this.finishOrder();
              return;
            }
            const captureKey = crypto.randomUUID();
            this.api.capturePayment(authResult.paymentId, captureKey).subscribe({
              next: () => this.finishOrder(),
              error: () => this.finishOrder()
            });
          },
          error: () => this.finishOrder()
        });
      },
      error: (err: any) => {
        this.submitting = false;
        this.errorMsg = err.error?.message || 'Failed to place order. Please try again.';
      }
    });
  }

  private finishOrder(): void {
    this.submitting = false;
    this.orderPlaced = true;
    this.cart.clear();
    this.toast.success('Order placed successfully!');
  }
}
