import type { LocalizedText } from '../../../shared/i18n/i18n';

export interface BasketProduct {
  readonly productId: string;
  readonly productName: LocalizedText;
  readonly unitPrice: number;
  readonly currency: string;
  readonly stock: number;
}

export interface BasketLine extends BasketProduct {
  readonly itemId: string;
  readonly quantity: number;
  readonly subtotal: number;
}

export class Basket {
  constructor(readonly items: readonly BasketLine[] = []) {}

  get count(): number {
    return this.items.reduce((amount, item) => amount + item.quantity, 0);
  }

  get currency(): string {
    return this.items[0]?.currency ?? 'PEN';
  }

  get total(): number {
    return this.items.reduce((amount, item) => amount + Math.round(item.subtotal * 100), 0) / 100;
  }

  add(product: BasketProduct, quantity: number): Basket {
    if (!Number.isSafeInteger(quantity) || quantity < 1) throw new Error('quantity');
    if (this.items.length && this.currency !== product.currency) throw new Error('currency');
    const previous = this.items.find(item => item.productId === product.productId);
    const units = (previous?.quantity ?? 0) + quantity;
    if (units > product.stock) throw new Error('stock');

    const item: BasketLine = {
      ...product,
      itemId: product.productId,
      quantity: units,
      subtotal: Math.round(product.unitPrice * 100) * units / 100,
    };
    return new Basket(previous ? this.items.map(line => line === previous ? item : line) : [...this.items, item]);
  }

  remove(itemId: string): Basket {
    return new Basket(this.items.filter(item => item.itemId !== itemId));
  }
}
