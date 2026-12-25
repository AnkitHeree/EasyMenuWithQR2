
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api, errorText } from '../../core/api';
import { Shop } from '../../core/models';
import { ImageInput } from '../../shared/image-input';

const EMPTY: Shop = {
  shopName: '',
  shopType: 'restaurant',
  slug: '',
  description: null,
  address: null,
  contactNo: null,
  openingHours: null,
  logoUrl: null,
  isActive: true
};

@Component({
  selector: 'app-shop-page',
  standalone: true,
  imports: [FormsModule, ImageInput],
  templateUrl: './shop.html'
})
export class ShopPage {
  private api = inject(Api);

  form = signal<Shop | null>(null);
  message = signal('');
  failed = signal(false);

  constructor() {
    this.api.shop().subscribe({
      next: s => this.form.set(s ?? { ...EMPTY }),
      error: e => this.show(errorText(e), true)
    });
  }

  suggestSlug(s: Shop) {
    if (!s.slug) {
      s.slug = s.shopName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 80);
    }
  }

  save() {
    this.api.saveShop(this.form()!).subscribe({
      next: s => {
        this.form.set(s);
        this.show('Saved.', false);
      },
      error: e => this.show(errorText(e), true)
    });
  }

  private show(text: string, failed: boolean) {
    this.message.set(text);
    this.failed.set(failed);
  }
}
