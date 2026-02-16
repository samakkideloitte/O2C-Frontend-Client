import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuditEntry } from '../../../core/models/api.models';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-admin-audit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoadingComponent],
  template: `
    <h1 class="text-2xl font-bold mb-4">Admin — Audit Trail</h1>

    <div class="flex flex-wrap gap-3 mb-4">
      <input type="text" [(ngModel)]="correlationId" placeholder="Correlation ID"
             class="px-3 py-2 border border-gray-300 rounded-lg text-sm min-w-[180px] focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <select [(ngModel)]="entityType"
              class="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
        <option value="">All Entity Types</option>
        <option value="Order">Order</option>
        <option value="Payment">Payment</option>
        <option value="Shipment">Shipment</option>
      </select>
      <input type="text" [(ngModel)]="entityId" placeholder="Entity ID"
             class="px-3 py-2 border border-gray-300 rounded-lg text-sm min-w-[180px] focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <button (click)="load()"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors cursor-pointer">
        Search
      </button>
    </div>

    <app-loading [show]="loading" />

    <div class="bg-white rounded-xl shadow-sm overflow-hidden" *ngIf="!loading && entries.length > 0">
      <table class="w-full">
        <thead>
          <tr class="border-b border-gray-200 bg-slate-50">
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">When</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Entity</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Action</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">By</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Reason</th>
            <th class="text-left py-3 px-4 text-xs uppercase text-gray-500 font-semibold">Correlation</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let e of entries" class="border-b border-slate-100 hover:bg-slate-50 transition-colors">
            <td class="py-3 px-4 text-sm">{{ e.occurredAt | date:'medium' }}</td>
            <td class="py-3 px-4">
              <span class="inline-block bg-indigo-100 text-indigo-800 text-xs font-semibold px-2 py-0.5 rounded mr-1.5">{{ e.entityType }}</span>
              <span class="text-xs text-gray-400">{{ e.entityId | slice:0:8 }}</span>
            </td>
            <td class="py-3 px-4 text-sm">{{ e.action }}</td>
            <td class="py-3 px-4 text-sm">{{ e.performedBy || 'system' }}</td>
            <td class="py-3 px-4 text-sm">{{ e.reason || '—' }}</td>
            <td class="py-3 px-4">
              <span *ngIf="e.correlationId"
                    class="text-blue-600 text-xs cursor-pointer hover:underline"
                    (click)="correlationId = e.correlationId!; load()">
                {{ e.correlationId | slice:0:8 }}...
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="text-center py-10 text-gray-500" *ngIf="!loading && entries.length === 0">
      <p>No audit entries match your filters.</p>
    </div>

    <div class="flex items-center justify-center gap-4 mt-5" *ngIf="totalCount > pageSize">
      <button (click)="goToPage(page - 1)" [disabled]="page <= 1"
              class="px-4 py-1.5 border border-gray-300 rounded-lg bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">Previous</button>
      <span class="text-sm text-gray-600">Page {{ page }}</span>
      <button (click)="goToPage(page + 1)" [disabled]="entries.length < pageSize"
              class="px-4 py-1.5 border border-gray-300 rounded-lg bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">Next</button>
    </div>
  `
})
export class AdminAuditComponent implements OnInit {
  entries: AuditEntry[] = [];
  loading = true;
  correlationId = '';
  entityType = '';
  entityId = '';
  page = 1;
  pageSize = 50;
  totalCount = 0;

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.api.queryAudit({
      correlationId: this.correlationId || null,
      entityType: this.entityType || null,
      entityId: this.entityId || null,
      page: this.page,
      pageSize: this.pageSize
    }).subscribe({
      next: res => { this.entries = res.items; this.totalCount = res.totalCount; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  goToPage(p: number): void { this.page = p; this.load(); }
}
