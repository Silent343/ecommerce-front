import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../../../shared/api-client';
import { CustomerAccount } from '../../identity/application/customer-account';
import type { NoticeRepository } from '../application/notifications';
import { AccountNotice } from '../domain/account-notice';

@Injectable()
export class HttpNotices implements NoticeRepository {
  private readonly api = inject(ApiClient);
  private readonly account = inject(CustomerAccount);

  async list(): Promise<readonly AccountNotice[]> {
    const notices = await this.api.request<AccountNotice[]>('GET', 'notifications', await this.account.token());
    return notices.map(notice => this.toNotice(notice));
  }

  async markRead(noticeId: string): Promise<AccountNotice> {
    const notice = await this.api.request<AccountNotice>('PUT', `notifications/${encodeURIComponent(noticeId)}/read`,
      await this.account.token());
    return this.toNotice(notice);
  }

  private toNotice(data: AccountNotice): AccountNotice {
    return new AccountNotice(data.id, data.type, data.read, data.createdAt);
  }
}
