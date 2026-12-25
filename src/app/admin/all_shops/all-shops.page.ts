import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api,errorText } from '../../core/api';
import { Account } from '../../core/models';

const today = (): string => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

@Component({
  standalone: true,
  imports: [FormsModule],
  templateUrl: './all-shops.page.html'
})
export class AllShops {
  private api = inject(Api);

  list = signal<Account[]>([]);
  search = signal('');
  message = signal('');
  failed = signal(false);

  shown = computed(() => {
    const q = this.search().trim().toLowerCase();

    return this.list().filter(a =>
      `${a.shopName ?? ''} ${a.fullName} ${a.email}`
        .toLowerCase()
        .includes(q)
    );
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.api.accounts().subscribe({
      next: l => {
        this.list.set(l);
      },
      error: e => {
        this.show(errorText(e), true);
      }
    });
  }

  expired(a: Account): boolean {
    return !!a.planExpiresOn && a.planExpiresOn < today();
  }

  save(a: Account, blocked: boolean): void {
    if (!a.shopId) return;

    if (
      blocked &&
      !a.isBlocked &&
      !confirm(`Block ${a.shopName}? Its menu will go offline.`)
    ) {
      return;
    }

    this.api.setPlan(
      a.shopId,
      blocked,
      a.planExpiresOn || null
    ).subscribe({
      next: () => {
        this.show('Saved.', false);
        this.load();
      },
      error: e => {
        this.show(errorText(e), true);
      }
    });
  }

  reset(a: Account): void {
    const password = prompt(
      `New temporary password for ${a.email} (8+ characters):`
    );

    if (!password) return;

    if (password.length < 8) {
      this.show('Password must be at least 8 characters.', true);
      return;
    }

    this.api.resetPassword(a.adminId, password).subscribe({
      next: () => {
        this.show(
          'Password reset. Give it to the owner and ask them to change it.',
          false
        );
      },
      error: e => {
        this.show(errorText(e), true);
      }
    });
  }

  private show(text: string, failed: boolean): void {
    this.message.set(text);
    this.failed.set(failed);
  }
}