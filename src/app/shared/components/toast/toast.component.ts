import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-20 right-4 z-[9999] flex flex-col gap-2">
      @for (toast of toastService.toasts(); track toast.id) {
        <div (click)="toastService.dismiss(toast.id)"
             class="px-5 py-3 rounded-lg text-white text-sm cursor-pointer shadow-lg animate-[slideIn_0.3s_ease] max-w-sm"
             [ngClass]="{
               'bg-green-600': toast.type === 'success',
               'bg-red-600': toast.type === 'error',
               'bg-amber-600': toast.type === 'warning',
               'bg-blue-600': toast.type === 'info'
             }">
          {{ toast.message }}
        </div>
      }
    </div>
  `,
  styles: [`
    @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } }
  `]
})
export class ToastComponent {
  constructor(public toastService: ToastService) {}
}
