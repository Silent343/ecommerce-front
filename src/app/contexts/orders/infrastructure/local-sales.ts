import { JsonStorage } from '../../../shared/json-storage';
import type { SaleRepository } from '../application/shopping';
import { Basket, type BasketLine, type BasketProduct } from '../domain/basket';
import { Order } from '../domain/order';

interface Snapshot {
  items: readonly BasketLine[];
  orders: readonly Order[];
}

export class LocalSales implements SaleRepository {
  private readonly storage = new JsonStorage<Snapshot>('luma.demo.sales.v1');

  private read(): Snapshot {
    return this.storage.read({ items: [], orders: [] });
  }

  async basket(): Promise<Basket> {
    return new Basket(this.read().items);
  }

  async add(product: BasketProduct, quantity: number): Promise<Basket> {
    const snapshot = this.read();
    const basket = new Basket(snapshot.items).add(product, quantity);
    this.storage.write({ ...snapshot, items: basket.items });
    return basket;
  }

  async remove(itemId: string): Promise<Basket> {
    const snapshot = this.read();
    const basket = new Basket(snapshot.items).remove(itemId);
    this.storage.write({ ...snapshot, items: basket.items });
    return basket;
  }

  async checkout(): Promise<Order> {
    const snapshot = this.read();
    const basket = new Basket(snapshot.items);
    if (!basket.count) throw new Error('empty');
    const order = new Order(crypto.randomUUID(), basket.items, 'CONFIRMED', basket.total,
      basket.currency, new Date().toISOString());
    this.storage.write({ items: [], orders: [order, ...snapshot.orders] });
    return order;
  }

  async list(): Promise<readonly Order[]> {
    return this.read().orders.map(data =>
      new Order(data.orderId, data.items, data.status, data.total, data.currency, data.createdAt));
  }

  async find(orderId: string): Promise<Order | null> {
    return (await this.list()).find(order => order.orderId === orderId) ?? null;
  }

  async cancel(): Promise<Order> {
    throw new Error('status');
  }
}
