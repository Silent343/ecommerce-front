import { Injectable, InjectionToken, inject } from '@angular/core';
import type { Category, Product } from '../domain/product';

export interface CatalogRepository {
  products(): Promise<readonly Product[]>;
  categories(): Promise<readonly Category[]>;
  find(id: string): Promise<Product | null>;
}

export const CATALOG_REPOSITORY = new InjectionToken<CatalogRepository>('Catalog repository');

@Injectable({ providedIn: 'root' })
export class Catalog {
  private readonly repository = inject(CATALOG_REPOSITORY);

  async browse() {
    const [products, categories] = await Promise.all([this.repository.products(), this.repository.categories()]);
    return { products, categories };
  }

  find(id: string): Promise<Product | null> {
    return this.repository.find(id);
  }
}
