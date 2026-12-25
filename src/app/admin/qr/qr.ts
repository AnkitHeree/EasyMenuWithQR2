import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as QRCode from 'qrcode';

import { environment } from '../../../environments/environment';
import { Api, errorText } from '../../core/api';
import { Shop } from '../../core/models';

@Component({
  standalone: true,
  imports: [RouterLink],
  templateUrl: './qr.html'
})
export class QrPage {
  private api = inject(Api);

  shop = signal<Shop | null>(null);
  image = signal('');
  link = signal('');
  needsShop = signal(false);
  message = signal('');

  local = ['localhost', '127.0.0.1'].includes(
    new URL(environment.publicBaseUrl || location.origin).hostname
  );

  constructor() {
    this.api.shop().subscribe({
      next: s => {
        if (s) {
          this.shop.set(s);
          this.draw(s.publicCode!);
        } else {
          this.needsShop.set(true);
        }
      },
      error: e => this.message.set(errorText(e))
    });
  }

  private async draw(code: string): Promise<void> {
    this.link.set(
      `${environment.publicBaseUrl || location.origin}/m/${code}`
    );

    this.image.set(
      await QRCode.toDataURL(this.link(), {
        width: 1024,
        margin: 4,
        errorCorrectionLevel: 'M'
      })
    );
  }

  print(): void {
    window.print();
  }

  regenerate(): void {
    if (
      !confirm(
        'Every QR code you have already printed will STOP working. Continue?'
      )
    ) {
      return;
    }

    this.api.newQr().subscribe({
      next: r => this.draw(r.publicCode),
      error: e => this.message.set(errorText(e))
    });
  }
}