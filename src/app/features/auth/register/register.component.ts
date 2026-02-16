import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-[80vh] flex items-center justify-center px-4">
      <div class="bg-white rounded-xl shadow-md w-full max-w-md p-8">
        <h2 class="text-2xl font-bold text-center mb-6">Create Account</h2>
        <form (ngSubmit)="onSubmit()" #f="ngForm">
          <div class="mb-4">
            <label for="name" class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input id="name" type="text" [(ngModel)]="fullName" name="fullName"
                   required minlength="2" placeholder="John Doe"
                   class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div class="mb-4">
            <label for="email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input id="email" type="email" [(ngModel)]="email" name="email"
                   required email placeholder="you@example.com"
                   class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div class="mb-4">
            <label for="password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input id="password" type="password" [(ngModel)]="password" name="password"
                   required minlength="6" placeholder="Min 6 characters"
                   class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
          </div>

          <p class="text-red-600 text-sm mb-3" *ngIf="errorMsg">{{ errorMsg }}</p>

          <button type="submit"
                  class="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  [disabled]="loading">
            {{ loading ? 'Creating...' : 'Create Account' }}
          </button>
        </form>

        <p class="text-center mt-5 text-sm text-gray-500">
          Already have an account? <a routerLink="/login" class="text-blue-600 hover:underline">Sign in</a>
        </p>
      </div>
    </div>
  `
})
export class RegisterComponent {
  fullName = '';
  email = '';
  password = '';
  loading = false;
  errorMsg = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  async onSubmit() {
    this.loading = true;
    this.errorMsg = '';

    try {
      await this.auth.register(this.email, this.password, this.fullName);
      this.toast.success('Account created! Redirecting to catalog...');
      this.router.navigate(['/catalog']);
    } catch (err: any) {
      this.errorMsg = err.error?.message || 'Registration failed.';
    } finally {
      this.loading = false;
    }
  }
}
