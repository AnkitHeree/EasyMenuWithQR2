import { Component, signal } from '@angular/core';

function initial(): string {
  return localStorage.getItem('qrmenu.theme')
    ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

@Component({
  selector: 'app-theme-toggle',
  template: `<button type="button" class="btn btn-sm btn-outline-secondary" (click)="toggle()" aria-label="Switch theme">
    <i class="bi" [class.bi-moon]="theme() === 'light'" [class.bi-sun]="theme() === 'dark'"></i></button>`
})
export class ThemeToggle {
  theme = signal(initial());
  constructor() { this.apply(); }
  toggle() {
    this.theme.set(this.theme() === 'dark' ? 'light' : 'dark');
    localStorage.setItem('qrmenu.theme', this.theme());
    this.apply();
  }
  private apply() { document.documentElement.setAttribute('data-bs-theme', this.theme()); }
}
