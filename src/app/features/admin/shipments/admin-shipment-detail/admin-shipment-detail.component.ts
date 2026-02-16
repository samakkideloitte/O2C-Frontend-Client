import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ShipmentDetail } from '../../../../core/models/api.models';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { TimelineComponent, TimelineItem } from '../../../../shared/components/timeline/timeline.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingComponent } from '../../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-admin-shipment-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StatusBadgeComponent, TimelineComponent, ConfirmDialogComponent, LoadingComponent],
  template: `
    <app-loading [show]="loading" />

    <div *ngIf="shipment && !loading">
      <div class="text-sm text-gray-500 mb-3">
        <a routerLink="/admin/shipments" class="text-blue-600 hover:underline">Shipments</a>
        <span class="mx-1">/</span>
        <span>{{ shipment.trackingNumber }}</span>
      </div>

      <div class="flex items-center gap-3 mb-6">
        <h1 class="text-2xl font-bold">{{ shipment.trackingNumber }}</h1>
        <app-status-badge [status]="shipment.status" />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div class="bg-white rounded-xl shadow-sm p-5">
          <h2 class="font-semibold mb-3">Shipment Info</h2>
          <dl class="grid grid-cols-[100px_1fr] gap-x-3 gap-y-1.5 text-sm mb-3">
            <dt class="font-medium text-gray-500">Carrier</dt>     <dd>{{ shipment.carrier }}</dd>
            <dt class="font-medium text-gray-500">Ship To</dt>     <dd>{{ shipment.shipToAddress }}, {{ shipment.shipToCity }}, {{ shipment.shipToPostcode }}, {{ shipment.shipToCountry }}</dd>
            <dt class="font-medium text-gray-500">Shipped</dt>     <dd>{{ shipment.shippedAt ? (shipment.shippedAt | date:'medium') : 'Not yet' }}</dd>
            <dt class="font-medium text-gray-500">Delivered</dt>   <dd>{{ shipment.deliveredAt ? (shipment.deliveredAt | date:'medium') : 'Not yet' }}</dd>
          </dl>
          <a [routerLink]="['/admin/orders', shipment.orderId]" class="text-blue-600 hover:underline text-sm">View Order</a>

          <h2 class="font-semibold mt-5 mb-3">Event Timeline</h2>
          <app-timeline [items]="timelineItems" />
        </div>

        <div class="space-y-4">
          <div class="bg-white rounded-xl shadow-sm p-5">
            <h2 class="font-semibold mb-3">Reship</h2>
            <div class="mb-3">
              <label class="block text-sm font-medium text-gray-700 mb-1">Reason</label>
              <textarea [(ngModel)]="reshipReason" rows="2" placeholder="Why reship?"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
            </div>
            <button (click)="confirmAction = 'reship'" [disabled]="!reshipReason.trim()"
                    class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
              Create Reshipment
            </button>
          </div>

          <div class="bg-white rounded-xl shadow-sm p-5">
            <h2 class="font-semibold mb-3">Record Exception</h2>
            <div class="mb-3">
              <label class="block text-sm font-medium text-gray-700 mb-1">Exception Type</label>
              <select [(ngModel)]="exceptionType"
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
                <option value="delay">Delay</option>
                <option value="address_issue">Address Issue</option>
                <option value="damaged">Damaged</option>
                <option value="lost">Lost</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="block text-sm font-medium text-gray-700 mb-1">Reason</label>
              <textarea [(ngModel)]="exceptionReason" rows="2"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
            </div>
            <button (click)="confirmAction = 'exception'" [disabled]="!exceptionReason.trim()"
                    class="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
              Record Exception
            </button>
          </div>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [open]="!!confirmAction"
      [title]="confirmAction === 'reship' ? 'Confirm Reship' : 'Confirm Exception'"
      [message]="confirmAction === 'reship' ? 'Create a new shipment for this order?' : 'Mark this shipment as an exception?'"
      (confirm)="executeAction()"
      (cancel)="confirmAction = ''"
    />
  `
})
export class AdminShipmentDetailComponent implements OnInit {
  shipment: ShipmentDetail | null = null;
  loading = true;
  timelineItems: TimelineItem[] = [];
  reshipReason = '';
  exceptionType = 'delay';
  exceptionReason = '';
  confirmAction = '';

  private shipmentId = '';

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.shipmentId = this.route.snapshot.paramMap.get('shipmentId')!;
    this.loadShipment();
  }

  loadShipment(): void {
    this.api.getAdminShipment(this.shipmentId).subscribe({
      next: s => {
        this.shipment = s;
        this.timelineItems = s.events.map((e, i) => ({
          label: e.status,
          description: e.description,
          date: e.occurredAt,
          active: i === s.events.length - 1
        }));
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  executeAction(): void {
    if (this.confirmAction === 'reship') {
      this.api.reshipShipment(this.shipmentId, this.reshipReason).subscribe({
        next: () => { this.toast.success('Reshipment created.'); this.reshipReason = ''; this.loadShipment(); },
        error: err => { this.toast.error(err.error?.message || 'Reship failed.'); }
      });
    } else if (this.confirmAction === 'exception') {
      this.api.shipmentException(this.shipmentId, this.exceptionType, this.exceptionReason).subscribe({
        next: () => { this.toast.success('Exception recorded.'); this.exceptionReason = ''; this.loadShipment(); },
        error: err => { this.toast.error(err.error?.message || 'Failed to record exception.'); }
      });
    }
    this.confirmAction = '';
  }
}
