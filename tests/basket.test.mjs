import test from 'node:test';
import assert from 'node:assert/strict';
import { Basket } from '../src/app/contexts/orders/domain/basket.ts';

const product = { productId: 'vase', productName: 'Vase', unitPrice: 79.95, currency: 'PEN', stock: 3 };

test('combines quantities using the current price and preserves the previous basket', () => {
  const before = new Basket().add(product, 1);
  const after = before.add({ ...product, unitPrice: 99.95 }, 2);
  assert.equal(before.count, 1);
  assert.equal(after.count, 3);
  assert.equal(after.total, 299.85);
  assert.equal(after.remove('vase').count, 0);
});

test('rejects invalid quantities, stock overflow and mixed currencies', () => {
  const basket = new Basket().add(product, 2);
  assert.throws(() => basket.add(product, 2), /stock/);
  assert.throws(() => basket.add(product, -1), /quantity/);
  assert.throws(() => basket.add({ ...product, currency: 'USD' }, 1), /currency/);
});
