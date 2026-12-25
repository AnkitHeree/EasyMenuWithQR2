import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api, errorText } from '../../core/api';
import { Dashboard as Data,Shop } from '../../core/models';

@Component({
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html'
})
export class Dashboard {
  private api = inject(Api);

  shop = signal<Shop | null>(null);
  data = signal<Data | null>(null);
  needsShop = signal(false);
  message = signal('');

  online(s: Shop): boolean {
    return s.isActive && !s.isBlocked
      && (!s.planExpiresOn ||
          s.planExpiresOn >= new Date().toLocaleDateString('en-CA'));
  }

  constructor() {
    this.api.shop().subscribe({
      next: s => {
        this.shop.set(s);

        if (!s) {
          this.needsShop.set(true);
        } else {
          this.api.dashboard().subscribe({
            next: d => {
              this.data.set(d);
            },
            error: e => {
              this.message.set(errorText(e));
            }
          });
        }
      },
      error: e => {
        this.message.set(errorText(e));
      }
    });
  }
}