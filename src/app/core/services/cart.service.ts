import { Injectable, signal, computed } from '@angular/core';
import { CartItem, CatalogItem, CatalogDetail } from '../models/api.models';

const CART_KEY = 'o2c_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private itemsSignal = signal<CartItem[]>(this.loadCart());

  items = this.itemsSignal.asReadonly();
  itemCount = computed(() => this.itemsSignal().reduce((sum, i) => sum + i.quantity, 0));
  subtotal = computed(() => this.itemsSignal().reduce((sum, i) => sum + i.price * i.quantity, 0));

  addItem(product: CatalogItem | CatalogDetail, qty: number = 1): void {
    const current = [...this.itemsSignal()];
    const idx = current.findIndex(i => i.productId === product.id);

    if (idx >= 0) {
      current[idx] = { ...current[idx], quantity: current[idx].quantity + qty };
    } else {
      current.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        price: product.price,
        quantity: qty,
        imageUrl: product.imageUrl,
        inStock: product.inStock,
        stockQty: product.stockQty
      });
    }

    this.updateCart(current);
  }

  updateQuantity(productId: string, qty: number): void {
    const current = this.itemsSignal().map(i =>
      i.productId === productId ? { ...i, quantity: Math.max(1, qty) } : i
    );
    this.updateCart(current);
  }

  removeItem(productId: string): void {
    this.updateCart(this.itemsSignal().filter(i => i.productId !== productId));
  }

  clear(): void {
    this.updateCart([]);
  }

  /**
   * Called during checkout to reconcile cart against current stock.
   * Removes unavailable items and adjusts quantities down if needed.
   */
  reconcile(stockMap: Map<string, number>): string[] {
    const warnings: string[] = [];
    let items = [...this.itemsSignal()];

    items = items.filter(item => {
      const available = stockMap.get(item.productId) ?? 0;
      if (available <= 0) {
        warnings.push(`${item.name} is no longer available and was removed.`);
        return false;
      }
      if (item.quantity > available) {
        item.quantity = available;
        warnings.push(`${item.name} quantity adjusted to ${available} (max in stock).`);
      }
      return true;
    });

    if (warnings.length) this.updateCart(items);
    return warnings;
  }

  private updateCart(items: CartItem[]): void {
    this.itemsSignal.set(items);
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }

  private loadCart(): CartItem[] {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    try { return JSON.parse(raw); } catch { return []; }
  }
}
