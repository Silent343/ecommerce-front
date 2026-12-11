import { Injectable, inject } from '@angular/core';
import { CustomerAccount } from '../../identity/application/customer-account';
import { ApiClient, hasStatus } from '../../../shared/api-client';
import type { SaleRepository } from '../application/shopping';
import { Basket, type BasketLine, type BasketProduct } from '../domain/basket';
import { Order } from '../domain/order';

type ItemResponse = Omit<BasketLine, 'currency' | 'stock' | 'productName'> & { productName: string };
interface CartResponse { items: ItemResponse[]; currency: string }
interface OrderResponse extends CartResponse {
  orderId: string;
  status: string;
  total: number;
  createdAt: string;
}

@Injectable()
export class HttpSales implements SaleRepository {
  private readonly api = inject(ApiClient);
  private readonly account = inject(CustomerAccount);

  async basket(): Promise<Basket> {
    return this.toBasket(await this.api.request<CartResponse>('GET', 'cart', await this.account.token()));
  }

  async add(product: BasketProduct, quantity: number): Promise<Basket> {
    const token = await this.account.token();
    const cart = await this.api.request<CartResponse>('POST', 'cart/items', token, { productId: product.productId, quantity });
    return this.toBasket(cart);
  }

  async remove(itemId: string): Promise<Basket> {
    const path = `cart/items/${encodeURIComponent(itemId)}`;
    return this.toBasket(await this.api.request<CartResponse>('DELETE', path, await this.account.token()));
  }

  async checkout(): Promise<Order> {
    return this.toOrder(await this.api.request<OrderResponse>('POST', 'orders/checkout', await this.account.token()));
  }

  async list(): Promise<readonly Order[]> {
    const orders = await this.api.request<OrderResponse[]>('GET', 'orders', await this.account.token());
    return orders.map(order => this.toOrder(order));
  }

  async find(orderId: string): Promise<Order | null> {
    try {
      const reply = await this.api.request<OrderResponse>('GET', this.orderPath(orderId), await this.account.token());
      return this.toOrder(reply);
    } catch (error) {
      if (hasStatus(error, 404)) return null;
      throw error;
    }
  }

  async cancel(orderId: string): Promise<Order> {
    const reply = await this.api.request<OrderResponse>('PUT', `${this.orderPath(orderId)}/cancel`, await this.account.token());
    return this.toOrder(reply);
  }

  private orderPath(orderId: string): string {
    return `orders/${encodeURIComponent(orderId)}`;
  }

  private toBasket(cart: CartResponse): Basket {
    return new Basket(this.toLines(cart));
  }

  private toOrder(order: OrderResponse): Order {
    return new Order(order.orderId, this.toLines(order), order.status, order.total, order.currency, order.createdAt);
  }

  private toLines(cart: CartResponse): BasketLine[] {
    return cart.items.map(item => ({ ...item, stock: item.quantity, currency: cart.currency }));
  }
}
