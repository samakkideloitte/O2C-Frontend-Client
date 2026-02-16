import { Component, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

export interface TimelineItem {
  label: string;
  description: string;
  date: string;
  active?: boolean;
}

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div class="relative pl-6">
      <div class="absolute left-[7px] top-1 bottom-1 w-0.5 bg-gray-200"></div>
      @for (item of items; track item.date) {
        <div class="relative mb-5">
          <div class="absolute -left-[13px] top-1 w-3 h-3 rounded-full border-2 border-white"
               [ngClass]="item.active ? 'bg-blue-500' : 'bg-gray-300'"></div>
          <div>
            <strong class="text-sm block">{{ item.label }}</strong>
            <p class="text-sm text-gray-500 my-0.5">{{ item.description }}</p>
            <time class="text-xs text-gray-400">{{ item.date | date:'medium' }}</time>
          </div>
        </div>
      }
    </div>
  `
})
export class TimelineComponent {
  @Input() items: TimelineItem[] = [];
}
