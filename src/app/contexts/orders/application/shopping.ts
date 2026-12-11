import { Injectable, InjectionToken, inject, signal } from '@angular/core';
import { Basket, type BasketProduct } from '../domain/basket';
import type { Order } from '../domain/order';

export interface SaleRepository {
  basket(): Promise<Basket>;
  add(product: BasketProduct, quantity: number): Promise<Basket>;
  remove(itemId: string): Promise<Basket>;
  checkout(): Promise<Order>;
  list(): Promise<readonly Order[]>;
  find(orderId: string): Promise<Order | null>;
  cancel(orderId: string): Promise<Order>;
}

export const SALE_REPOSITORY = new InjectionToken<SaleRepository>('Sale repository');

@Injectable({ providedIn: 'root' })
export class Shopping {
  private readonly repository = inject(SALE_REPOSITORY);
  private readonly basketState = signal(new Basket());
  private readonly mutation = signal(false);
  private revision = 0;
  readonly basket = this.basketState.asReadonly();
  readonly busy = this.mutation.asReadonly();

  clear(): void {
    this.revision += 1;
    this.basketState.set(new Basket());
  }

  async load(): Promise<void> {
    if (this.busy()) return;
    const revision = this.revision;
    const basket = await this.repository.basket();
    if (revision === this.revision) this.basketState.set(basket);
  }

  async add(product: BasketProduct, quantity: number): Promise<void> {
    await this.change(async () => ({ basket: await this.repository.add(product, quantity), result: undefined }));
  }

  async remove(itemId: string): Promise<void> {
    await this.change(async () => ({ basket: await this.repository.remove(itemId), result: undefined }));
  }

  checkout(): Promise<Order> {
    return this.change(async () => ({ basket: new Basket(), result: await this.repository.checkout() }));
  }

  orders(): Promise<readonly Order[]> {
    return this.repository.list();
  }

  find(orderId: string): Promise<Order | null> {
    return this.repository.find(orderId);
  }

  cancel(orderId: string): Promise<Order> {
    return this.repository.cancel(orderId);
  }

  private async change<T>(work: () => Promise<{ basket: Basket; result: T }>): Promise<T> {
    if (this.busy()) throw new Error('busy');
    const revision = ++this.revision;
    this.mutation.set(true);
    try {
      const { basket, result } = await work();
      if (revision !== this.revision) throw new Error('session');
      this.basketState.set(basket);
      return result;
    } finally {
      this.mutation.set(false);
    }
  }
}
