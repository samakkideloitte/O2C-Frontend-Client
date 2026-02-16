import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-slate-900 flex items-center justify-center px-4">
      <div class="bg-slate-800 rounded-xl shadow-2xl w-full max-w-md p-8 border border-slate-700">
        <!-- header -->
        <div class="text-center mb-8">
          <div class="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round"
                    d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
            </svg>
          </div>
          <h2 class="text-2xl font-bold text-white">Admin Panel</h2>
          <p class="text-slate-400 text-sm mt-1">Sign in with admin credentials</p>
        </div>

        <!-- credential chip — click to auto-fill -->
        <button (click)="autofill()"
                class="w-full mb-6 p-3 bg-slate-700/50 border border-dashed border-slate-600 rounded-lg hover:bg-slate-700 hover:border-blue-500 transition-all cursor-pointer group">
          <p class="text-xs text-slate-400 mb-1 group-hover:text-blue-400 transition-colors">Click to auto-fill credentials</p>
          <div class="flex items-center justify-center gap-4 text-sm">
            <span class="text-slate-300 font-mono">admin&#64;o2c.local</span>
            <span class="text-slate-500">|</span>
            <span class="text-slate-300 font-mono">Admin123!</span>
          </div>
        </button>

        <!-- form -->
        <form (ngSubmit)="onSubmit()" #f="ngForm">
          <div class="mb-4">
            <label for="email" class="block text-sm font-medium text-slate-300 mb-1">Email</label>
            <input id="email" type="email" [(ngModel)]="email" name="email"
                   required email placeholder="admin@o2c.local"
                   class="w-full px-3 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div class="mb-4">
            <label for="password" class="block text-sm font-medium text-slate-300 mb-1">Password</label>
            <input id="password" type="password" [(ngModel)]="password" name="password"
                   required minlength="6" placeholder="Admin123!"
                   class="w-full px-3 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
          </div>

          <p class="text-red-400 text-sm mb-3" *ngIf="errorMsg">{{ errorMsg }}</p>

          <button type="submit"
                  class="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  [disabled]="loading">
            {{ loading ? 'Signing in...' : 'Sign In as Admin' }}
          </button>
        </form>

        <p class="text-center mt-5 text-sm text-slate-500">
          Not an admin? <a routerLink="/login" class="text-blue-400 hover:underline">User login</a>
        </p>
      </div>
    </div>
  `
})
export class AdminLoginComponent {
  email = '';
  password = '';
  loading = false;
  errorMsg = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  autofill() {
    this.email = 'admin@o2c.local';
    this.password = 'Admin123!';
  }

  async onSubmit() {
    this.loading = true;
    this.errorMsg = '';

    try {
      const res = await this.auth.login(this.email, this.password);
      if (!this.auth.isAdmin()) {
        this.errorMsg = 'This account does not have admin privileges.';
        this.auth.logout();
        return;
      }
      this.toast.success('Welcome back, ' + res.fullName + '!');
      this.router.navigate(['/admin']);
    } catch (err: any) {
      this.errorMsg = err.error?.message || 'Login failed. Check your credentials.';
    } finally {
      this.loading = false;
    }
  }
}
