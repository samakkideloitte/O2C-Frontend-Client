import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';
import { LayoutComponent } from './layout/layout.component';

export const routes: Routes = [
  // public routes (no layout wrapper)
  { path: 'login', loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },
  { path: 'access-denied', loadComponent: () => import('./features/auth/access-denied.component').then(m => m.AccessDeniedComponent) },
  { path: 'admin/login', loadComponent: () => import('./features/auth/admin-login/admin-login.component').then(m => m.AdminLoginComponent) },

  // authenticated routes — wrapped in the layout (header + nav)
  {
    path: '',
    component: LayoutComponent,
    children: [
      // customer
      { path: 'catalog', loadComponent: () => import('./features/catalog/product-list/product-list.component').then(m => m.ProductListComponent) },
      { path: 'catalog/:sku', loadComponent: () => import('./features/catalog/product-detail/product-detail.component').then(m => m.ProductDetailComponent) },
      { path: 'cart', canActivate: [authGuard], loadComponent: () => import('./features/cart/cart.component').then(m => m.CartComponent) },
      { path: 'checkout', canActivate: [authGuard], loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent) },
      { path: 'pay/:orderId', canActivate: [authGuard], loadComponent: () => import('./features/payments/payment.component').then(m => m.PaymentComponent) },
      { path: 'orders', canActivate: [authGuard], loadComponent: () => import('./features/orders/order-list/order-list.component').then(m => m.OrderListComponent) },
      { path: 'orders/:orderId', canActivate: [authGuard], loadComponent: () => import('./features/orders/order-detail/order-detail.component').then(m => m.OrderDetailComponent) },
      { path: 'orders/:orderId/track', canActivate: [authGuard], loadComponent: () => import('./features/orders/order-track/order-track.component').then(m => m.OrderTrackComponent) },

      // admin
      { path: 'admin', canActivate: [adminGuard], loadComponent: () => import('./features/admin/dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
      { path: 'admin/orders', canActivate: [adminGuard], loadComponent: () => import('./features/admin/orders/admin-order-list/admin-order-list.component').then(m => m.AdminOrderListComponent) },
      { path: 'admin/orders/:orderId', canActivate: [adminGuard], loadComponent: () => import('./features/admin/orders/admin-order-detail/admin-order-detail.component').then(m => m.AdminOrderDetailComponent) },
      { path: 'admin/payments', canActivate: [adminGuard], loadComponent: () => import('./features/admin/payments/admin-payment-list/admin-payment-list.component').then(m => m.AdminPaymentListComponent) },
      { path: 'admin/payments/:paymentId', canActivate: [adminGuard], loadComponent: () => import('./features/admin/payments/admin-payment-detail/admin-payment-detail.component').then(m => m.AdminPaymentDetailComponent) },
      { path: 'admin/shipments', canActivate: [adminGuard], loadComponent: () => import('./features/admin/shipments/admin-shipment-list/admin-shipment-list.component').then(m => m.AdminShipmentListComponent) },
      { path: 'admin/shipments/:shipmentId', canActivate: [adminGuard], loadComponent: () => import('./features/admin/shipments/admin-shipment-detail/admin-shipment-detail.component').then(m => m.AdminShipmentDetailComponent) },
      { path: 'admin/audit', canActivate: [adminGuard], loadComponent: () => import('./features/admin/audit/admin-audit.component').then(m => m.AdminAuditComponent) },

      // default
      { path: '', redirectTo: 'catalog', pathMatch: 'full' },
    ]
  },

  { path: '**', redirectTo: 'catalog' }
];
