import { Component, inject, signal } from '@angular/core';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { Api } from '../../core/api';
import { session } from '../../core/auth';
import { ThemeToggle } from '../../shared/theme';

@Component({
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    ThemeToggle
  ],
  templateUrl: './layout.html'
})
export class Layout {
  private router = inject(Router);
  private api = inject(Api);

  name = session.get()?.fullName;

  links = [
    { path: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
    { path: 'shop', label: 'Shop', icon: 'bi-shop' },
    { path: 'categories', label: 'Categories', icon: 'bi-tags' },
    { path: 'menu-items', label: 'Items', icon: 'bi-list-ul' },
    { path: 'qr-code', label: 'QR code', icon: 'bi-qr-code' },
    { path: 'account', label: 'Password', icon: 'bi-key' }
  ];

  isSuper = signal(false);

  constructor() {
    this.api.me().subscribe({
      next: m => this.isSuper.set(m.isSuperAdmin),
      error: () => {}
    });
  }

  logout(): void {
    session.clear();
    this.router.navigate(['/admin/login']);
  }
}