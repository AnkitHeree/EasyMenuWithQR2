import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Api, errorText } from '../core/api';
import { PublicMenu } from '../core/models';
import { ThemeToggle } from '../shared/theme';

@Component({
  imports: [ThemeToggle],
  template: `
  <main class="container py-3" style="max-width: 720px">
    @if (message()) { <div class="alert alert-warning">{{ message() }}</div> }
    @if (menu(); as m) {
      <header class="d-flex gap-3 align-items-start mb-3">
        @if (m.shop.logoUrl) { <img [src]="m.shop.logoUrl" alt="" class="thumb rounded-circle"> }
        <div class="me-auto">
          <h1 class="h4 mb-1">{{ m.shop.shopName }}</h1>
          @if (m.shop.description) { <div class="small">{{ m.shop.description }}</div> }
          @if (m.shop.openingHours) { <div class="small text-body-secondary"><i class="bi bi-clock"></i> {{ m.shop.openingHours }}</div> }
          @if (m.shop.address) { <div class="small text-body-secondary"><i class="bi bi-geo-alt"></i> {{ m.shop.address }}</div> }
          @if (m.shop.contactNo) { <a class="small" [href]="'tel:' + m.shop.contactNo"><i class="bi bi-telephone"></i> {{ m.shop.contactNo }}</a> }
        </div>
        <app-theme-toggle />
      </header>
      <input type="search" class="form-control mb-2" placeholder="Search" aria-label="Search the menu"
             (input)="search.set($any($event.target).value)">
      <div class="chips d-flex gap-2 pb-2 mb-2">
        <button class="btn btn-sm rounded-pill" [class]="selected() === 0 ? 'btn-primary' : 'btn-outline-primary'" (click)="selected.set(0)">All</button>
        @for (c of m.categories; track c.categoryId) {
          <button class="btn btn-sm rounded-pill flex-shrink-0" [class]="selected() === c.categoryId ? 'btn-primary' : 'btn-outline-primary'"
                  (click)="selected.set(c.categoryId!)">{{ c.categoryName }}</button>
        }
      </div>
      @for (g of groups(); track g.category.categoryId) {
        <h2 class="h5 mt-3 d-flex align-items-center gap-2">
          @if (g.category.imageUrl) { <img [src]="g.category.imageUrl" alt="" class="thumb rounded"> }
          {{ g.category.categoryName }}</h2>
        @for (i of g.items; track i.itemId) {
          <article class="card mb-2" [class.opacity-50]="!i.isAvailable"><div class="card-body d-flex gap-3">
            <div class="me-auto">
              <h3 class="h6 mb-1">
                @if (i.foodType === 'veg') { <span class="food veg" title="Veg" role="img" aria-label="Veg"></span> }
                @if (i.foodType === 'nonveg') { <span class="food nonveg" title="Non-veg" role="img" aria-label="Non-veg"></span> }
                @if (i.foodType === 'egg') { <span class="food egg" title="Contains egg" role="img" aria-label="Contains egg"></span> }
                {{ i.itemName }}
                @if (i.unit) { <span class="text-body-secondary fw-normal">· {{ i.unit }}</span> }
                @if (i.isFeatured) { <i class="bi bi-star-fill text-warning" title="Featured"></i> }</h3>
              @if (i.description) { <p class="small text-body-secondary mb-1">{{ i.description }}</p> }
              @if (i.discountPrice !== null) {
                <strong>₹{{ i.discountPrice }}</strong> <del class="small text-body-secondary">₹{{ i.price }}</del>
              } @else { <strong>₹{{ i.price }}</strong> }
              @if (!i.isAvailable) { <span class="badge text-bg-secondary ms-2">Sold out</span> }
            </div>
            @if (i.imageUrl) { <img [src]="i.imageUrl" [alt]="i.itemName" loading="lazy" class="rounded" style="width:88px;height:88px;object-fit:cover"> }
          </div></article>
        }
      } @empty { <p class="text-body-secondary">No items found.</p> }
    }
  </main>`
})
export class Menu implements OnInit {
  private api = inject(Api);
  code = input<string>();
  slug = input<string>();
  menu = signal<PublicMenu | null>(null);
  message = signal('');
  search = signal('');
  selected = signal(0);

  groups = computed(() => {
    const m = this.menu();
    if (!m) return [];
    const q = this.search().trim().toLowerCase();
    return m.categories
      .filter(c => !this.selected() || c.categoryId === this.selected())
      .map(category => ({
        category,
        items: m.items.filter(i => i.categoryId === category.categoryId
          && (!q || `${i.itemName} ${i.description ?? ''}`.toLowerCase().includes(q)))
      }))
      .filter(g => g.items.length);
  });

  ngOnInit() {
    const call = this.code() ? this.api.menu('code', this.code()!) : this.api.menu('slug', this.slug()!);
    call.subscribe({
      next: m => { this.menu.set(m); document.title = m.shop.shopName; },
      error: e => this.message.set(errorText(e))
    });
  }
}
