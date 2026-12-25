
import { Routes } from '@angular/router';
import { authGuard } from './core/auth';

export const routes: Routes = [

  // Admin Login
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./auth/login').then(m => m.Login)
  },

  // Admin Layout & Protected Routes
  {
    path: 'admin',
    canActivate: [authGuard],

    loadComponent: () =>
      import('./admin/layout/layout').then(m => m.Layout),

    children: [

      // Dashboard
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./admin/dashboard/dashboard').then(m => m.Dashboard)
      },

      // Shop Profile
      {
        path: 'shop',
        loadComponent: () =>
          import('./admin/shop/shop').then(m => m.ShopPage)
      },

      // Categories
      {
        path: 'categories',
        loadComponent: () =>
          import('./admin/categories/categories.page').then(m => m.Categories)
      },

      // Menu Items
      {
        path: 'menu-items',
        loadComponent: () =>
          import('./admin/items/items').then(m => m.Items)
      },

      // QR Code
      {
        path: 'qr-code',
        loadComponent: () =>
          import('./admin/qr/qr').then(m => m.QrPage)
      },

      // Account Settings
      {
        path: 'account',
        loadComponent: () =>
          import('./admin/account/account.page').then(m => m.AccountPage)
      },

      // All Shops (Super Admin)
      {
        path: 'all-shops',
        loadComponent: () =>
          import('./admin/all_shops/all-shops.page').then(m => m.AllShops)
      },

      // Default Admin Route
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      }

    ]
  },

  // Customer Menu (QR Code)
  {
    path: 'm/:code',
    loadComponent: () =>
      import('./customer/menu').then(m => m.Menu)
  },

  // Customer Menu (Slug)
  {
    path: 'menu/:slug',
    loadComponent: () =>
      import('./customer/menu').then(m => m.Menu)
  },

  // Wildcard Route
  {
    path: '**',
    redirectTo: 'admin'
  }

];
