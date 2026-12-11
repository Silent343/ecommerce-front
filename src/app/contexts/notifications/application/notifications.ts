import { Injectable, InjectionToken, inject } from '@angular/core';
import type { AccountNotice } from '../domain/account-notice';

export interface NoticeRepository {
  list(): Promise<readonly AccountNotice[]>;
  markRead(noticeId: string): Promise<AccountNotice>;
}

export const NOTICE_REPOSITORY = new InjectionToken<NoticeRepository>('Notice repository');

@Injectable({ providedIn: 'root' })
export class Notifications {
  private readonly repository = inject(NOTICE_REPOSITORY);

  list(): Promise<readonly AccountNotice[]> {
    return this.repository.list();
  }

  markRead(noticeId: string): Promise<AccountNotice> {
    return this.repository.markRead(noticeId);
  }
}
