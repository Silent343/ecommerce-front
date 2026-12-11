import { ChangeDetectionStrategy, Component, effect, inject, untracked } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { isDemoStore } from '../config/store-mode';
import { CustomerAccount } from '../contexts/identity/application/customer-account';
import { Shopping } from '../contexts/orders/application/shopping';
import { I18n } from '../shared/i18n/i18n';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, Icon],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShell {
  protected readonly i18n = inject(I18n);
  protected readonly shopping = inject(Shopping);
  private readonly account = inject(CustomerAccount);
  private readonly router = inject(Router);
  protected readonly demo = isDemoStore;

  constructor() {
    effect(() => {
      const customer = this.account.customer();
      untracked(() => {
        this.shopping.clear();
        if (this.demo || customer) {
          void this.shopping.load().catch(() => {});
        } else if (/^\/(admin|cart|orders|notifications)(\/|\?|$)/.test(this.router.url)) {
          void this.router.navigate(['/account'], { queryParams: { returnTo: this.router.url } });
        }
      });
    });
  }
}
