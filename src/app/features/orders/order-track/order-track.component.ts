import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { ShipmentDto, ShipmentDetail } from '../../../core/models/api.models';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { TimelineComponent, TimelineItem } from '../../../shared/components/timeline/timeline.component';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-order-track',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusBadgeComponent, TimelineComponent, LoadingComponent],
  template: `
    <div class="text-sm text-gray-500 mb-3">
      <a routerLink="/orders" class="text-blue-600 hover:underline">My Orders</a>
      <span class="mx-1">/</span>
      <a [routerLink]="['/orders', orderId]" class="text-blue-600 hover:underline">Order</a>
      <span class="mx-1">/</span>
      <span>Track</span>
    </div>

    <h1 class="text-2xl font-bold mb-6">Track Delivery</h1>

    <app-loading [show]="loading" />

    <div *ngIf="!loading && shipments.length === 0" class="text-center py-10 text-gray-500">
      <p>No shipments found for this order yet.</p>
    </div>

    <div *ngFor="let shipment of shipments"
         class="bg-white rounded-xl shadow-sm p-5 mb-4">
      <div class="flex justify-between items-center mb-4">
        <div>
          <strong class="text-sm">{{ shipment.carrier }}</strong>
          <span *ngIf="shipment.trackingNumber" class="text-blue-600 ml-3 text-sm">{{ shipment.trackingNumber }}</span>
        </div>
        <app-status-badge [status]="shipment.status" />
      </div>

      <div *ngIf="shipment.status === 'Exception'"
           class="bg-red-50 text-red-600 px-4 py-2 rounded-lg mb-4 text-sm">
        There's an issue with this shipment. Check events below for details.
      </div>

      <app-timeline [items]="timelineMap[shipment.id] || []" />
    </div>
  `
})
export class OrderTrackComponent implements OnInit, OnDestroy {
  orderId = '';
  shipments: ShipmentDto[] = [];
  timelineMap: Record<string, TimelineItem[]> = {};
  loading = true;
  private pollTimer?: ReturnType<typeof setInterval>;

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit(): void {
    this.orderId = this.route.snapshot.paramMap.get('orderId')!;
    this.loadShipments();

    this.pollTimer = setInterval(() => {
      if (!document.hidden) this.loadShipments();
    }, 30000);
  }

  ngOnDestroy(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
  }

  private loadShipments(): void {
    this.api.getShipmentsByOrder(this.orderId).subscribe({
      next: shipments => {
        this.shipments = shipments;
        this.loading = false;

        shipments.forEach(s => {
          this.api.getShipmentEvents(s.id).subscribe({
            next: detail => {
              this.timelineMap[s.id] = detail.events.map((e, i) => ({
                label: e.status,
                description: e.description,
                date: e.occurredAt,
                active: i === detail.events.length - 1
              }));
            }
          });
        });
      },
      error: () => { this.loading = false; }
    });
  }
}
