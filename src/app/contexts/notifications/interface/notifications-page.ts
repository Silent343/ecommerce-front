import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { I18n } from '../../../shared/i18n/i18n';
import type { MessageKey } from '../../../shared/i18n/messages';
import { Notifications } from '../application/notifications';
import type { AccountNotice } from '../domain/account-notice';

@Component({
  template: `
    <section class="container page narrow">
      <h1>{{ i18n.t('notifications') }}</h1>
      @if (failure()) { <p class="error" role="alert">{{ i18n.t('operationError') }}</p> }
      <button type="button" class="button secondary" [disabled]="busy()" (click)="load()">{{ i18n.t('refresh') }}</button>
      @if (busy() && !notices().length) {
        <p class="empty-state" role="status">{{ i18n.t('loading') }}</p>
      } @else if (notices().length) {
        <ul class="line-list panel">
          @for (item of notices(); track item.id) {
            <li class="row">
              <div><strong>{{ i18n.t(description(item.type)) }}</strong><small>{{ i18n.date(item.createdAt) }}</small></div>
              @if (!item.read) {
                <button type="button" class="text-link" [disabled]="busy()" (click)="markRead(item.id)">
                  {{ i18n.t('markRead') }}
                </button>
              }
            </li>
          }
        </ul>
      } @else if (!failure()) {
        <p class="empty-state">{{ i18n.t('newsEmpty') }}</p>
      }
    </section>
  `,
  styles: 'ul { margin-top: 18px; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsPage {
  protected readonly i18n = inject(I18n);
  private readonly notifications = inject(Notifications);
  protected readonly notices = signal<readonly AccountNotice[]>([]);
  protected readonly busy = signal(false);
  protected readonly failure = signal(false);

  constructor() { void this.load(); }

  protected load(): Promise<void> {
    return this.run(async () => this.notices.set(await this.notifications.list()));
  }

  protected markRead(id: string): Promise<void> {
    return this.run(async () => {
      const updated = await this.notifications.markRead(id);
      this.notices.update(notices => notices.map(notice => notice.id === id ? updated : notice));
    });
  }

  protected description(type: string): MessageKey {
    const messages: Readonly<Record<string, MessageKey>> = {
      ORDER_CONFIRMED: 'noticeConfirmed', PAYMENT_FAILED: 'noticeFailed', PAYMENT_COMPLETED: 'noticePaid',
    };
    return messages[type] ?? 'noticeGeneric';
  }

  private async run(action: () => Promise<void>): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.failure.set(false);
    try { await action(); }
    catch { this.failure.set(true); }
    finally { this.busy.set(false); }
  }
}
