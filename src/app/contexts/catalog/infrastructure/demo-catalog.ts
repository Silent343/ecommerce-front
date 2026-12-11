import type { CatalogRepository } from '../application/catalog';
import { Product, type Category } from '../domain/product';

const categories: readonly Category[] = [
  { id: 'ceramics', name: { key: 'ceramics' } },
  { id: 'lighting', name: { key: 'lighting' } },
  { id: 'textiles', name: { key: 'textiles' } },
];

const products: readonly Product[] = [
  new Product('alba', { key: 'vase' }, { key: 'vaseDesc' }, 'ceramics', 129, 'PEN', 12, '/images/alba.webp'),
  new Product('bruma', { key: 'mugs' }, { key: 'mugsDesc' }, 'ceramics', 89, 'PEN', 15, '/images/bruma.webp'),
  new Product('nido', { key: 'lamp' }, { key: 'lampDesc' }, 'lighting', 249, 'PEN', 8, '/images/nido.webp'),
  new Product('duna', { key: 'throw' }, { key: 'throwDesc' }, 'textiles', 159, 'PEN', 10, '/images/duna.webp'),
];

export class DemoCatalog implements CatalogRepository {
  async products() { return products; }
  async categories() { return categories; }

  async find(id: string) {
    return products.find(product => product.id === id) ?? null;
  }
}
