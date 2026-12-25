import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Api, errorText } from '../../core/api';

@Component({
  standalone: true,
  selector: 'app-account',
  imports: [FormsModule],
  templateUrl: './account.page.html'
})
export class AccountPage {
  private api = inject(Api);

  message = signal('');
  failed = signal(false);

  save(f: NgForm): void {
    const v = f.value;

    if (v.next !== v.again) {
      this.show('New passwords do not match.', true);
      return;
    }

    this.api.changePassword(v.current, v.next).subscribe({
      next: () => {
        f.resetForm();
        this.show('Password changed.', false);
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