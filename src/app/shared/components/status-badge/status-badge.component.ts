import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide" [ngClass]="badgeClass">{{ label }}</span>`
})
export class StatusBadgeComponent {
  @Input() status = '';

  get label(): string { return this.status; }

  get badgeClass(): string {
    const s = this.status.toLowerCase();
    if (['paid', 'captured', 'delivered', 'completed'].includes(s)) return 'bg-green-100 text-green-800';
    if (['processing', 'authorized', 'shipped', 'intransit'].includes(s)) return 'bg-blue-100 text-blue-800';
    if (['pending', 'accepted', 'paymentpending', 'packed'].includes(s)) return 'bg-yellow-100 text-yellow-800';
    if (['failed', 'cancelled', 'exception', 'returned'].includes(s)) return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-700';
  }
}
