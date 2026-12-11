import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { I18n } from '../../../shared/i18n/i18n';
import type { MessageKey } from '../../../shared/i18n/messages';
import { Payments } from '../application/payments';
import type { Payment } from '../domain/payment';

@Component({
  selector: 'app-payment-summary',
  template: `
    <section class="panel stack payment">
      <h2>{{ i18n.t('payment') }}</h2>
      @if (loading()) {
        <p role="status">{{ i18n.t('loading') }}</p>
      } @else if (failed()) {
        <p role="alert" class="error">{{ i18n.t('operationError') }}</p>
      } @else if (payment(); as item) {
        <div class="row"><span>{{ i18n.t(status(item.status)) }}</span>
          <strong>{{ i18n.money(item.amount, item.currency) }}</strong></div>
        @if (item.receiptNumber) {
          <p>{{ i18n.t('receipt') }} <strong>{{ item.receiptNumber }}</strong></p>
        }
      } @else {
        <p class="muted">{{ i18n.t('paymentAwait') }}</p>
      }
    </section>
  `,
  styles: '.payment { margin-top: 16px; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentSummary {
  readonly orderId = input.required<string>();
  readonly revision = input(0);
  protected readonly i18n = inject(I18n);
  private readonly payments = inject(Payments);
  protected readonly payment = signal<Payment | null>(null);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);

  constructor() {
    effect(onCleanup => {
      const orderId = this.orderId();
      this.revision();
      let current = true;
      onCleanup(() => { current = false; });
      this.loading.set(true);
      this.failed.set(false);
      void this.payments.find(orderId)
        .then(value => { if (current) this.payment.set(value); })
        .catch(() => { if (current) this.failed.set(true); })
        .finally(() => { if (current) this.loading.set(false); });
    });
  }

  protected status(code: string): MessageKey {
    const statuses: Readonly<Record<string, MessageKey>> = {
      PENDING: 'pending', COMPLETED: 'paid', FAILED: 'failed', REFUNDED: 'refunded',
    };
    return statuses[code] ?? 'unknown';
  }
}
