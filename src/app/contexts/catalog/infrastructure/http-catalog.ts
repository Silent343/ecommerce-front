import { Injectable, inject } from '@angular/core';
import { ApiClient, hasStatus } from '../../../shared/api-client';
import type { CatalogRepository } from '../application/catalog';
import { Product, type Category } from '../domain/product';

interface ProductResponse {
  id: string;
  name: string;
  description: string | null;
  categoryId: string | null;
  price: number;
  currency: string;
  stock: number;
  active: boolean;
  images: { url: string; primary: boolean }[];
}

@Injectable()
export class HttpCatalog implements CatalogRepository {
  private readonly api = inject(ApiClient);

  async products(): Promise<Product[]> {
    const products = await this.api.request<ProductResponse[]>('GET', 'products');
    return products.filter(product => product.active).map(product => this.toProduct(product));
  }

  categories(): Promise<Category[]> {
    return this.api.request<Category[]>('GET', 'categories');
  }

  async find(id: string): Promise<Product | null> {
    try {
      const product = await this.api.request<ProductResponse>('GET', `products/${encodeURIComponent(id)}`);
      return product.active ? this.toProduct(product) : null;
    } catch (error) {
      if (hasStatus(error, 404)) return null;
      throw error;
    }
  }

  private toProduct(product: ProductResponse): Product {
    const photo = product.images.find(image => image.primary) ?? product.images[0];
    const url = photo?.url;
    const safePhoto = url && /^(https?:\/\/|\/images\/)/i.test(url) ? url : '';
    return new Product(product.id, product.name, product.description ?? '', product.categoryId,
      product.price, product.currency, product.stock, safePhoto);
  }
}
