import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../../shared/i18n/i18n';
import { Icon } from '../../../shared/icon';
import { Shopping } from '../application/shopping';
import type { Order } from '../domain/order';
import { orderStatusMessage } from './status';

@Component({
  imports: [RouterLink, Icon],
  templateUrl: './orders-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersPage {
  protected readonly i18n = inject(I18n);
  private readonly shopping = inject(Shopping);
  protected readonly orders = signal<readonly Order[]>([]);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly status = orderStatusMessage;

  constructor() { void this.load(); }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.failed.set(false);
    try {
      this.orders.set(await this.shopping.orders());
    } catch {
      this.failed.set(true);
    } finally {
      this.loading.set(false);
    }
  }
}
