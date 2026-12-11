import type { BasketLine } from './basket';

export class Order {
  constructor(
    readonly orderId: string,
    readonly items: readonly BasketLine[],
    readonly status: string,
    readonly total: number,
    readonly currency: string,
    readonly createdAt: string,
  ) {}

  get canCancel(): boolean {
    return this.status === 'PENDING';
  }
}
