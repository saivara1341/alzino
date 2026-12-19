import test from 'node:test';
import assert from 'node:assert/strict';
import {
  readLastGoodInventorySnapshot,
  saveLastGoodInventorySnapshot,
  shouldPreserveInventorySnapshot
} from '../src/utils/inventorySnapshotSafety.js';

const products = count => Array.from({ length: count }, (_, index) => ({ id: `P-${index}`, name: `Product ${index}` }));

test('rejects an empty cloud snapshot when local inventory exists', () => {
  assert.equal(shouldPreserveInventorySnapshot(products(1), []), true);
});

test('rejects a sharply truncated snapshot for a substantial inventory', () => {
  assert.equal(shouldPreserveInventorySnapshot(products(100), products(20)), true);
  assert.equal(shouldPreserveInventorySnapshot(products(100), products(60)), false);
});

test('accepts the first valid snapshot when there is no local inventory', () => {
  assert.equal(shouldPreserveInventorySnapshot([], products(30)), false);
});

test('keeps the last-good snapshot when an empty or truncated update arrives', () => {
  const values = new Map();
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
  assert.equal(saveLastGoodInventorySnapshot(products(100), storage, 'shop-1'), true);
  assert.equal(saveLastGoodInventorySnapshot([], storage, 'shop-1'), false);
  assert.equal(saveLastGoodInventorySnapshot(products(20), storage, 'shop-1'), false);
  assert.equal(readLastGoodInventorySnapshot(storage, 'shop-1').length, 100);
  assert.equal(readLastGoodInventorySnapshot(storage, 'shop-2'), null);
});
