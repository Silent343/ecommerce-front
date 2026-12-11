import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../../shared/i18n/i18n';
import { Icon } from '../../../shared/icon';
import { ProductPhoto } from '../../../shared/product-photo';
import { Catalog } from '../application/catalog';
import type { Product } from '../domain/product';

@Component({
  imports: [RouterLink, Icon, ProductPhoto],
  templateUrl: './store-page.html',
  styleUrl: './store-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StorePage {
  private readonly catalog = inject(Catalog);
  protected readonly i18n = inject(I18n);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly data = signal<Awaited<ReturnType<Catalog['browse']>> | null>(null);
  protected readonly category = signal('');
  protected readonly query = signal('');
  protected readonly sort = signal('featured');

  protected readonly products = computed(() => {
    const category = this.category();
    const query = this.normalize(this.query().trim());
    const results = (this.data()?.products ?? []).filter(product =>
      (!category || product.categoryId === category) &&
      [product.name, product.description].some(value => this.normalize(this.i18n.text(value)).includes(query)));
    const sort = this.sort();
    if (sort === 'featured') return results;
    return results.sort((left, right) => this.byPrice(left, right, sort));
  });

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.failed.set(false);
    try {
      this.data.set(await this.catalog.browse());
    } catch {
      this.failed.set(true);
    } finally {
      this.loading.set(false);
    }
  }

  protected filter(category: string): void {
    this.category.set(category);
  }

  protected reset(): void {
    this.category.set('');
    this.query.set('');
    this.sort.set('featured');
  }

  protected goToCollection(section: HTMLElement): void {
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start' });
  }

  private normalize(value: string): string {
    return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(this.i18n.locale());
  }

  private byPrice(left: Product, right: Product, sort: string): number {
    const byCurrency = left.currency.localeCompare(right.currency);
    return byCurrency || (sort === 'low' ? left.price - right.price : right.price - left.price);
  }
}
