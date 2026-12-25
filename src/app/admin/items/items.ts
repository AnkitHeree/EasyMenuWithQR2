import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Api, errorText } from '../../core/api';
import { Category,Item } from '../../core/models';
import { ImageInput } from '../../shared/image-input';

@Component({
  standalone: true,
  imports: [FormsModule, ImageInput, RouterLink],
  templateUrl: './items.html'
})
export class Items {
  private api = inject(Api);

  list = signal<Item[]>([]);
  categories = signal<Category[]>([]);
  form = signal<Item | null>(null);
  loaded = signal(false);
  message = signal('');

  constructor() {
    this.api.categories().subscribe({
      next: c => {
        this.categories.set(c);
        this.loaded.set(true);
        this.load();
      },
      error: e => this.message.set(errorText(e))
    });
  }

  load(): void {
    this.api.items().subscribe({
      next: l => this.list.set(l),
      error: e => this.message.set(errorText(e))
    });
  }

  categoryName(id: number): string | undefined {
    return this.categories().find(
      c => c.categoryId === id
    )?.categoryName;
  }

  add(): void {
    this.message.set('');

    this.form.set({
      categoryId: this.categories()[0].categoryId!,
      itemName: '',
      description: null,
      unit: null,
      price: 0,
      discountPrice: null,
      imageUrl: null,
      displayOrder: 0,
      isAvailable: true,
      isFeatured: false,
      isActive: true,
      foodType: null
    });
  }

  edit(i: Item): void {
    this.message.set('');
    this.form.set({ ...i });
    scrollTo(0, 0);
  }

  save(): void {
    this.api.saveItem(this.form()!).subscribe({
      next: () => {
        this.form.set(null);
        this.message.set('');
        this.load();
      },
      error: e => this.message.set(errorText(e))
    });
  }

  remove(i: Item): void {
    if (!confirm(`Delete "${i.itemName}"?`)) {
      return;
    }

    this.api.deleteItem(i.itemId!).subscribe({
      next: () => this.load(),
      error: e => this.message.set(errorText(e))
    });
  }
}