import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { MoneyPipe } from '../../shared/pipes/currency-format.pipe';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MoneyPipe],
  template: `
    <h1 class="text-2xl font-bold mb-6">Shopping Cart</h1>

    <div class="text-center py-10" *ngIf="cart.items().length === 0">
      <p class="text-gray-500 mb-2">Your cart is empty.</p>
      <a routerLink="/catalog" class="text-blue-600 hover:underline text-sm">Browse the catalog</a>
    </div>

    <div class="flex flex-wrap gap-8" *ngIf="cart.items().length > 0">
      <div class="flex-1 min-w-0">
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-200">
              <th class="text-left py-2 px-3 text-xs uppercase text-gray-500 font-semibold">Product</th>
              <th class="text-left py-2 px-3 text-xs uppercase text-gray-500 font-semibold">Price</th>
              <th class="text-left py-2 px-3 text-xs uppercase text-gray-500 font-semibold">Qty</th>
              <th class="text-left py-2 px-3 text-xs uppercase text-gray-500 font-semibold">Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of cart.items()" class="border-b border-slate-100"
                [ngClass]="{'opacity-50': !item.inStock}">
              <td class="py-3 px-3">
                <div class="font-medium text-sm">{{ item.name }}</div>
                <div class="text-xs text-gray-400">{{ item.sku }}</div>
                <span *ngIf="!item.inStock"
                      class="inline-block mt-1 text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded">Unavailable</span>
              </td>
              <td class="py-3 px-3 text-sm">{{ item.price | money }}</td>
              <td class="py-3 px-3">
                <input type="number" [ngModel]="item.quantity" min="1" [max]="item.stockQty"
                       (ngModelChange)="cart.updateQuantity(item.productId, $event)"
                       class="w-16 px-2 py-1 border border-gray-300 rounded text-center text-sm" />
              </td>
              <td class="py-3 px-3 font-semibold text-sm">{{ item.price * item.quantity | money }}</td>
              <td class="py-3 px-3">
                <button (click)="cart.removeItem(item.productId)"
                        class="text-red-600 hover:underline text-sm cursor-pointer">Remove</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="w-72 bg-slate-50 rounded-xl p-5 h-fit shrink-0">
        <div class="flex justify-between text-sm mb-2">
          <span>Subtotal ({{ cart.itemCount() }} items)</span>
          <strong>{{ cart.subtotal() | money }}</strong>
        </div>
        <div class="flex justify-between text-sm text-gray-400 mb-4">
          <span>Shipping</span>
          <span>Calculated at checkout</span>
        </div>
        <hr class="border-gray-200 mb-4" />
        <a routerLink="/checkout"
           class="block w-full text-center py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
          Proceed to Checkout
        </a>
      </div>
    </div>
  `
})
export class CartComponent {
  constructor(public cart: CartService) {}
}
