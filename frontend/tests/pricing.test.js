import { test } from 'node:test';
import assert from 'node:assert/strict';
import { effectivePrice, isDiscounted } from '../src/utils/pricing.js';

test('price shown matches what the server charges', () => {
  assert.equal(effectivePrice({ price: 250 }), 250);
  assert.equal(effectivePrice({ price: 250, salePrice: 199 }), 199);
  assert.equal(effectivePrice({ price: 250, salePrice: 0 }), 250, 'a sale price of 0 is not free');
  assert.equal(effectivePrice({ price: 250, salePrice: 300 }), 250, 'a sale price above the price is ignored');
  assert.equal(effectivePrice({ price: 250 }, { salePrice: 0 }), 250, 'an option with 0 keeps the product price');
  assert.equal(effectivePrice({ price: 250, salePrice: 220 }, { salePrice: 180 }), 180);
  assert.equal(effectivePrice({ price: '250' }, { salePrice: '' }), 250);
  assert.equal(effectivePrice(null), 0);
  assert.equal(isDiscounted({ price: 250, salePrice: 199 }), true);
  assert.equal(isDiscounted({ price: 250, salePrice: 300 }), false);
});
