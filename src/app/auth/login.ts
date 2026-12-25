import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api, errorText } from '../core/api';
import { session } from '../core/auth';
import { ThemeToggle } from '../shared/theme';

@Component({
  imports: [FormsModule, ThemeToggle],
  template: `
  <main class="container py-5" style="max-width: 420px">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="h3 mb-0"><i class="bi bi-qr-code"></i> QRMenu</h1><app-theme-toggle />
    </div>
    <form #f="ngForm" (ngSubmit)="submit()" class="card card-body gap-3">
      <h2 class="h5 mb-0">{{ registering() ? 'Create account' : 'Admin login' }}</h2>
      @if (registering()) {
        <input class="form-control" name="name" [(ngModel)]="fullName" placeholder="Your name" required maxlength="100">
      }
      <input class="form-control" type="email" name="email" [(ngModel)]="email" placeholder="Email" required email>
      <input class="form-control" type="password" name="password" [(ngModel)]="password" required
             [minlength]="registering() ? 8 : 1" [placeholder]="registering() ? 'Password (8+ characters)' : 'Password'">
      @if (message()) { <div class="alert alert-danger py-2 mb-0">{{ message() }}</div> }
      <button class="btn btn-primary" [disabled]="f.invalid || busy()">{{ registering() ? 'Register' : 'Log in' }}</button>
      <button type="button" class="btn btn-link p-0" (click)="registering.set(!registering()); message.set('')">
        {{ registering() ? 'I already have an account' : 'Create a new account' }}</button>
    </form>
  </main>`
})
export class Login {
  private api = inject(Api);
  private router = inject(Router);
  fullName = ''; email = ''; password = '';
  registering = signal(false);
  busy = signal(false);
  message = signal('');

  submit() {
    this.busy.set(true);
    this.message.set('');
    const call = this.registering()
      ? this.api.register(this.fullName, this.email, this.password)
      : this.api.login(this.email, this.password);
    call.subscribe({
      next: s => { session.set(s); this.router.navigate(['/admin/dashboard']); },
      error: e => { this.message.set(errorText(e)); this.busy.set(false); }
    });
  }
}
