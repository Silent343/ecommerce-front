import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { isDemoStore } from '../../../config/store-mode';
import { I18n } from '../../../shared/i18n/i18n';
import { Icon } from '../../../shared/icon';
import { PaymentSummary } from '../../payments/interface/payment-summary';
import { Shopping } from '../application/shopping';
import type { Order } from '../domain/order';
import { orderStatusMessage } from './status';

@Component({
  imports: [RouterLink, Icon, PaymentSummary],
  templateUrl: './order-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderPage {
  protected readonly i18n = inject(I18n);
  private readonly shopping = inject(Shopping);
  private readonly parameters = toSignal(inject(ActivatedRoute).paramMap);
  protected readonly order = signal<Order | null>(null);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly busy = signal(false);
  protected readonly mutationFailed = signal(false);
  protected readonly revision = signal(0);
  protected readonly demo = isDemoStore;
  protected readonly placed = inject(Router).currentNavigation()?.extras.state?.['placed'] === true;
  protected readonly status = orderStatusMessage;
  private request = 0;

  constructor() {
    effect(() => {
      const orderId = this.parameters()?.get('id');
      if (orderId) void this.load(orderId);
    });
  }

  protected async load(orderId = this.parameters()?.get('id') ?? ''): Promise<void> {
    const request = ++this.request;
    this.loading.set(true);
    this.failed.set(false);
    this.mutationFailed.set(false);
    try {
      const order = await this.shopping.find(orderId);
      if (request === this.request) {
        this.order.set(order);
        this.revision.update(value => value + 1);
      }
    } catch {
      if (request === this.request) this.failed.set(true);
    } finally {
      if (request === this.request) this.loading.set(false);
    }
  }

  protected async cancel(order: Order): Promise<void> {
    this.busy.set(true);
    this.mutationFailed.set(false);
    try {
      const updated = await this.shopping.cancel(order.orderId);
      if (this.order() === order) this.order.set(updated);
    } catch {
      this.mutationFailed.set(true);
    } finally {
      this.busy.set(false);
    }
  }
}
