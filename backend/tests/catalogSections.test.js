const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sectionOf, filledSections } = require('../utils/catalogSections');

test('a product belongs to the section of its category slug or name', () => {
  assert.equal(sectionOf({ category: { slug: 'playstation' } }), 'playstation');
  assert.equal(sectionOf({ category: { slug: 'other', name: { ar: 'سماعات' } } }), 'audio');
  assert.equal(sectionOf({ category: { slug: 'unknown' } }), undefined);
  assert.equal(sectionOf({}), undefined);
});

test('a used or refurbished phone counts as a used phone', () => {
  assert.equal(sectionOf({ category: { slug: 'phones' }, condition: 'used' }), 'used-phones');
  assert.equal(sectionOf({ category: { slug: 'phones' }, specs: { condition: 'refurbished' } }), 'used-phones');
  assert.equal(sectionOf({ category: { slug: 'phones' }, condition: 'new' }), 'phones');
});

test('only sections with products are listed', () => {
  const filled = filledSections([{ category: { slug: 'phones' } }, { category: { slug: 'chargers' } }, { category: null }]);
  assert.deepEqual([...filled].sort(), ['chargers', 'phones']);
});
