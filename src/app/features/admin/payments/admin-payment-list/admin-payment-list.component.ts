import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';
import { PaymentDetail } from '../../../../core/models/api.models';
import { MoneyPipe } from '../../../../shared/pipes/currency-format.pipe';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { LoadingComponent } from '../../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-admin-payment-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MoneyPipe, StatusBadgeComponent, LoadingComponent],
  template: `
    <h1 class="text-2xl font-bold mb-4">Admin — Payments</h1>

    <app-loading [show]="loading" />

    <div class="bg-white rounded-xl shadow-sm overflow-hidden" *ngIf="!loading && payments.length > 0">
      <table class="w-full">
        <thead>
          <tr class="border-b border-gray-200 bg-slate-50">
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Payment ID</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Status</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Amount</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Method</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let p of payments" class="border-b border-slate-100 hover:bg-slate-50 transition-colors">
            <td class="py-3 px-4"><a [routerLink]="['/admin/payments', p.id]" class="text-blue-600 hover:underline text-sm">{{ p.id | slice:0:8 }}...</a></td>
            <td class="py-3 px-4"><app-status-badge [status]="p.status" /></td>
            <td class="py-3 px-4 text-sm">{{ p.amount | money }}</td>
            <td class="py-3 px-4 text-sm">{{ p.method }}</td>
            <td class="py-3 px-4 text-sm text-gray-500">{{ p.createdAt | date:'mediumDate' }}</td>
            <td class="py-3 px-4"><a [routerLink]="['/admin/payments', p.id]" class="text-blue-600 hover:underline text-sm">View</a></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex items-center justify-center gap-4 mt-5" *ngIf="totalCount > pageSize">
      <button (click)="goToPage(page - 1)" [disabled]="page <= 1"
              class="px-4 py-1.5 border border-gray-300 rounded-lg bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">Previous</button>
      <span class="text-sm text-gray-600">Page {{ page }}</span>
      <button (click)="goToPage(page + 1)" [disabled]="payments.length < pageSize"
              class="px-4 py-1.5 border border-gray-300 rounded-lg bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">Next</button>
    </div>
  `
})
export class AdminPaymentListComponent implements OnInit {
  payments: PaymentDetail[] = [];
  loading = true;
  page = 1;
  pageSize = 20;
  totalCount = 0;

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.api.listPayments(this.page, this.pageSize).subscribe({
      next: res => { this.payments = res.items; this.totalCount = res.totalCount; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  goToPage(p: number): void { this.page = p; this.load(); }
}
