import test from 'node:test';
import assert from 'node:assert/strict';
import { SalesPeriod } from '../src/app/contexts/administration/domain/administration.ts';

test('accepts inclusive start and exclusive end in ISO dates', () => {
  const period = SalesPeriod.create('2024-02-29', '2025-02-28');
  assert.equal(period?.start, '2024-02-29');
  assert.equal(period?.end, '2025-02-28');
});

test('rejects invalid dates, reversed ranges and periods longer than 366 days', () => {
  assert.equal(SalesPeriod.create('2025-02-29', '2025-03-02'), null);
  assert.equal(SalesPeriod.create('2025-03-02', '2025-03-01'), null);
  assert.equal(SalesPeriod.create('2025-01-01', '2026-01-03'), null);
});
