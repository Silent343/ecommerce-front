import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { isDemoStore } from '../../../config/store-mode';
import { I18n } from '../../../shared/i18n/i18n';
import type { MessageKey } from '../../../shared/i18n/messages';
import { Icon } from '../../../shared/icon';
import { Shopping } from '../application/shopping';

@Component({
  imports: [RouterLink, Icon],
  templateUrl: './cart-page.html',
  styles: `
    .layout { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(250px, 1fr); gap: clamp(16px, 5vw, 55px); align-items: start; }
    .panel h2 { margin: 0; }
    .total { display: flex; justify-content: space-between; gap: 16px; border-top: 1px solid var(--line); padding-top: 16px; }
    .row button { grid-column: 1 / -1; justify-self: start; }
    @media (max-width: 680px) { .layout { grid-template-columns: 1fr; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartPage {
  protected readonly shopping = inject(Shopping);
  protected readonly i18n = inject(I18n);
  private readonly router = inject(Router);
  protected readonly demo = isDemoStore;
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly checkoutBusy = signal(false);
  protected readonly feedback = signal<MessageKey | null>(null);

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.failed.set(false);
    this.feedback.set(null);
    try {
      await this.shopping.load();
    } catch {
      this.failed.set(true);
    } finally {
      this.loading.set(false);
    }
  }

  protected async remove(itemId: string): Promise<void> {
    this.feedback.set(null);
    try {
      await this.shopping.remove(itemId);
    } catch {
      this.feedback.set('cartError');
    }
  }

  protected async checkout(): Promise<void> {
    if (!this.shopping.basket().count) return;
    this.feedback.set(null);
    this.checkoutBusy.set(true);
    try {
      const order = await this.shopping.checkout();
      await this.router.navigate(['/orders', order.orderId], { state: { placed: true } });
    } catch {
      this.feedback.set('checkoutError');
      try { await this.shopping.load(); } catch { /* Preserve the checkout message. */ }
    } finally {
      this.checkoutBusy.set(false);
    }
  }
}
