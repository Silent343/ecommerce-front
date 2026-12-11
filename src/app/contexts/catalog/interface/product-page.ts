import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { isDemoStore } from '../../../config/store-mode';
import { I18n } from '../../../shared/i18n/i18n';
import type { MessageKey } from '../../../shared/i18n/messages';
import { Icon } from '../../../shared/icon';
import { ProductPhoto } from '../../../shared/product-photo';
import { Shopping } from '../../orders/application/shopping';
import { CustomerAccount } from '../../identity/application/customer-account';
import { Catalog } from '../application/catalog';
import type { Product } from '../domain/product';

@Component({
  imports: [RouterLink, Icon, ProductPhoto],
  templateUrl: './product-page.html',
  styles: `
    .detail { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: clamp(24px, 6vw, 84px); }
    app-product-photo { aspect-ratio: 1.05; border-radius: 10px; }
    .description { color: var(--muted); line-height: 1.75; max-width: 43ch; }
    .price { font-size: 1.2rem; font-weight: 600; margin: 10px 0 18px; }
    .quantity { display: grid; width: 90px; gap: 5px; font-size: .86rem; }
    .actions { align-items: end; margin: 23px 0 13px; }
    @media (max-width: 670px) { .detail { grid-template-columns: 1fr; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductPage {
  private readonly catalog = inject(Catalog);
  private readonly account = inject(CustomerAccount);
  private readonly router = inject(Router);
  private readonly parameters = toSignal(inject(ActivatedRoute).paramMap);
  protected readonly shopping = inject(Shopping);
  protected readonly i18n = inject(I18n);
  protected readonly product = signal<Product | null>(null);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly quantity = signal(1);
  protected readonly feedback = signal<MessageKey | null>(null);
  private request = 0;

  constructor() {
    effect(() => {
      const id = this.parameters()?.get('id');
      if (id) void this.load(id);
    });
  }

  protected async load(id = this.parameters()?.get('id') ?? ''): Promise<void> {
    const request = ++this.request;
    this.loading.set(true);
    this.failed.set(false);
    this.feedback.set(null);
    this.quantity.set(1);
    try {
      const product = await this.catalog.find(id);
      if (request === this.request) this.product.set(product);
    } catch {
      if (request === this.request) this.failed.set(true);
    } finally {
      if (request === this.request) this.loading.set(false);
    }
  }

  protected async add(product: Product): Promise<void> {
    const quantity = this.quantity();
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > product.stock || this.shopping.busy()) return;
    if (!isDemoStore && !this.account.customer()) {
      await this.router.navigate(['/account'], { queryParams: { returnTo: this.router.url } });
      return;
    }

    this.feedback.set(null);
    try {
      await this.shopping.add({
        productId: product.id, productName: product.name,
        unitPrice: product.price, currency: product.currency, stock: product.stock,
      }, quantity);
      this.feedback.set('added');
    } catch (error) {
      const reason = error instanceof Error ? error.message : '';
      this.feedback.set(reason === 'stock' ? 'stockError' : reason === 'currency' ? 'currencyError' : 'cartError');
    }
  }
}
