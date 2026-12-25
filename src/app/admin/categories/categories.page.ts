import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api,errorText } from '../../core/api';
import { Category } from '../../core/models';
import { ImageInput } from '../../shared/image-input';

@Component({
  standalone: true,
  imports: [FormsModule, ImageInput],
  templateUrl: './categories.page.html'
})
export class Categories {
  private api = inject(Api);

  list = signal<Category[]>([]);
  form = signal<Category | null>(null);
  message = signal('');

  constructor() {
    this.load();
  }

  load(): void {
    this.api.categories().subscribe({
      next: l => this.list.set(l),
      error: e => this.message.set(errorText(e))
    });
  }

  add(): void {
    this.message.set('');

    this.form.set({
      categoryName: '',
      imageUrl: null,
      displayOrder: this.list().length + 1,
      isActive: true
    });
  }

  edit(c: Category): void {
    this.message.set('');
    this.form.set({ ...c });
  }

  save(): void {
    this.api.saveCategory(this.form()!).subscribe({
      next: () => {
        this.form.set(null);
        this.message.set('');
        this.load();
      },
      error: e => this.message.set(errorText(e))
    });
  }

  remove(c: Category): void {
    if (!confirm(`Delete "${c.categoryName}"?`)) {
      return;
    }

    this.api.deleteCategory(c.categoryId!).subscribe({
      next: () => {
        this.message.set('');
        this.load();
      },
      error: e => this.message.set(errorText(e))
    });
  }
}