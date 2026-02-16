import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center py-12 text-gray-500" *ngIf="show">
      <div class="w-9 h-9 border-3 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
      <p class="mt-3 text-sm" *ngIf="message">{{ message }}</p>
    </div>
  `
})
export class LoadingComponent {
  @Input() show = true;
  @Input() message = '';
}
