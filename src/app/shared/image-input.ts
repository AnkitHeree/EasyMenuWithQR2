import { Component, inject, model, signal } from '@angular/core';
import { Api, errorText } from '../core/api';

@Component({
  selector: 'app-image-input',
  template: `
    <div class="d-flex align-items-center gap-2">
      @if (url(); as u) {
        <img [src]="u" alt="" class="thumb rounded border">
        <button type="button" class="btn btn-sm btn-outline-danger" (click)="url.set(null)" aria-label="Remove image">
          <i class="bi bi-x-lg"></i></button>
      }
      <input type="file" class="form-control" accept="image/png,image/jpeg,image/webp" (change)="pick($event)">
    </div>
    @if (message()) { <div class="small text-danger">{{ message() }}</div> }`
})
export class ImageInput {
  private api = inject(Api);
  url = model<string | null>(null);
  message = signal('');

  pick(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.message.set('');
    this.api.upload(file).subscribe({
      next: r => { this.url.set(r.url); input.value = ''; },
      error: e => this.message.set(errorText(e))
    });
  }
}
