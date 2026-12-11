import { inject } from '@angular/core';
import { Router, type CanActivateFn, type Routes } from '@angular/router';
import { CustomerAccount } from '../contexts/identity/application/customer-account';
import { isDemoStore } from './store-mode';

const customerOnly: CanActivateFn = (_, state) => {
  if (isDemoStore || inject(CustomerAccount).customer()) return true;
  return inject(Router).createUrlTree(['/account'], { queryParams: { returnTo: state.url } });
};

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('../contexts/catalog/interface/store-page').then(m => m.StorePage) },
  { path: 'product/:id', loadComponent: () => import('../contexts/catalog/interface/product-page').then(m => m.ProductPage) },
  { path: 'cart', canActivate: [customerOnly], loadComponent: () => import('../contexts/orders/interface/cart-page').then(m => m.CartPage) },
  { path: 'orders', canActivate: [customerOnly], loadComponent: () => import('../contexts/orders/interface/orders-page').then(m => m.OrdersPage) },
  { path: 'orders/:id', canActivate: [customerOnly], loadComponent: () => import('../contexts/orders/interface/order-page').then(m => m.OrderPage) },
  { path: 'account', loadComponent: () => import('../contexts/identity/interface/account-page').then(m => m.AccountPage) },
  ...(!isDemoStore ? [{
    path: 'admin', canActivate: [customerOnly],
    loadComponent: () => import('../contexts/administration/interface/admin-page').then(m => m.AdminPage),
  }, {
    path: 'notifications', canActivate: [customerOnly],
    loadComponent: () => import('../contexts/notifications/interface/notifications-page').then(m => m.NotificationsPage),
  }] : []),
  { path: '**', loadComponent: () => import('../shell/not-found-page').then(m => m.NotFoundPage) },
];
