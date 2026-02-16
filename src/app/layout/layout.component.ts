import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { CartService } from '../core/services/cart.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="bg-slate-900 text-white sticky top-0 z-50 shadow-lg">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <!-- logo -->
        <a routerLink="/" class="text-xl font-bold tracking-tight hover:text-blue-400 transition-colors">
          O2C Store
        </a>

        <!-- center nav -->
        <nav class="hidden md:flex items-center gap-1" *ngIf="auth.isLoggedIn()">
          <ng-container *ngIf="!auth.isAdmin()">
            <a routerLink="/catalog" routerLinkActive="!bg-slate-700 !text-white"
               class="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              Catalog
            </a>
            <a routerLink="/orders" routerLinkActive="!bg-slate-700 !text-white"
               class="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              My Orders
            </a>
          </ng-container>

          <ng-container *ngIf="auth.isAdmin()">
            <a routerLink="/admin" routerLinkActive="!bg-slate-700 !text-white" [routerLinkActiveOptions]="{exact:true}"
               class="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              Dashboard
            </a>
            <a routerLink="/admin/orders" routerLinkActive="!bg-slate-700 !text-white"
               class="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              Orders
            </a>
            <a routerLink="/admin/payments" routerLinkActive="!bg-slate-700 !text-white"
               class="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              Payments
            </a>
            <a routerLink="/admin/shipments" routerLinkActive="!bg-slate-700 !text-white"
               class="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              Shipments
            </a>
            <a routerLink="/admin/audit" routerLinkActive="!bg-slate-700 !text-white"
               class="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              Audit
            </a>
          </ng-container>
        </nav>

        <!-- right side -->
        <div class="flex items-center gap-3">
          <!-- GUEST: show login / sign up -->
          <ng-container *ngIf="!auth.isLoggedIn()">
            <a routerLink="/login"
               class="text-sm text-slate-300 hover:text-white transition-colors px-3 py-2">
              Log in
            </a>
            <a routerLink="/register"
               class="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition-colors">
              Sign up
            </a>
          </ng-container>

          <!-- LOGGED IN: cart (customer) + user area -->
          <ng-container *ngIf="auth.isLoggedIn()">
            <!-- cart icon (customer only) -->
            <a *ngIf="!auth.isAdmin()" routerLink="/cart"
               class="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round"
                      d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
              </svg>
              <span *ngIf="cart.itemCount() > 0"
                    class="absolute -top-1 -right-1 bg-blue-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {{ cart.itemCount() }}
              </span>
            </a>

            <!-- user -->
            <div class="flex items-center gap-3 ml-1">
              <div class="hidden sm:flex items-center gap-2">
                <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-sm font-bold uppercase">
                  {{ auth.user()?.fullName?.charAt(0) }}
                </div>
                <span class="text-sm text-slate-300">{{ auth.user()?.fullName }}</span>
              </div>
              <button (click)="auth.logout()"
                      class="text-sm text-slate-400 hover:text-white border border-slate-600 hover:border-slate-500 px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
                Logout
              </button>
            </div>
          </ng-container>

          <!-- mobile menu button -->
          <button *ngIf="auth.isLoggedIn()" (click)="mobileOpen = !mobileOpen"
                  class="md:hidden p-2 text-slate-300 hover:text-white cursor-pointer">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
              <path *ngIf="!mobileOpen" stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              <path *ngIf="mobileOpen" stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- mobile nav -->
      <nav *ngIf="mobileOpen && auth.isLoggedIn()"
           class="md:hidden border-t border-slate-700 px-4 py-3 space-y-1">
        <ng-container *ngIf="!auth.isAdmin()">
          <a routerLink="/catalog" (click)="mobileOpen = false"
             class="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800">Catalog</a>
          <a routerLink="/orders" (click)="mobileOpen = false"
             class="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800">My Orders</a>
        </ng-container>
        <ng-container *ngIf="auth.isAdmin()">
          <a routerLink="/admin" (click)="mobileOpen = false"
             class="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800">Dashboard</a>
          <a routerLink="/admin/orders" (click)="mobileOpen = false"
             class="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800">Orders</a>
          <a routerLink="/admin/payments" (click)="mobileOpen = false"
             class="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800">Payments</a>
          <a routerLink="/admin/shipments" (click)="mobileOpen = false"
             class="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800">Shipments</a>
          <a routerLink="/admin/audit" (click)="mobileOpen = false"
             class="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800">Audit</a>
        </ng-container>
      </nav>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <router-outlet></router-outlet>
    </main>
  `
})
export class LayoutComponent {
  mobileOpen = false;
  constructor(public auth: AuthService, public cart: CartService) {}
}
