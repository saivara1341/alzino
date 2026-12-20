import test from 'node:test';
import assert from 'node:assert/strict';
import { hasUsableSellingPrice } from '../src/utils/posPriceGuard.js';

test('accepts a positive numeric selling price', () => {
  assert.equal(hasUsableSellingPrice(1465), true);
  assert.equal(hasUsableSellingPrice('1465'), true);
});

test('rejects missing, zero, negative, and invalid selling prices', () => {
  for (const value of [undefined, null, '', 0, '0', -1, 'not a price']) {
    assert.equal(hasUsableSellingPrice(value), false, `expected ${String(value)} to be rejected`);
  }
});
