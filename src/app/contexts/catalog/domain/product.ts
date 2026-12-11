import type { LocalizedText } from '../../../shared/i18n/i18n';

export interface Category {
  readonly id: string;
  readonly name: LocalizedText;
}

export class Product {
  constructor(
    readonly id: string,
    readonly name: LocalizedText,
    readonly description: LocalizedText,
    readonly categoryId: string | null,
    readonly price: number,
    readonly currency: string,
    readonly stock: number,
    readonly photo: string,
  ) {}

  get available(): boolean {
    return this.stock > 0;
  }
}
