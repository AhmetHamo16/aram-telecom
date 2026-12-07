const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { seoPage } = require('../utils/seoPage');

const template = fs.readFileSync(path.join(__dirname, '..', '..', 'frontend', 'index.html'), 'utf8');
const fakeProducts = (rows) => ({
  findOne: (query) => ({ select: () => ({ lean: async () => rows.find((p) => p.slug === query.slug || query.$or?.some((c) => c.slug === p.slug)) || null }) }),
});

test('product page carries its own title, price, image and structured data', async () => {
  const Product = fakeProducts([{ _id: 'x', slug: 'redmi-note-13-pro', name: { ar: 'ريدمي نوت 13 برو', en: 'Redmi Note 13 Pro' },
    description: { ar: 'هاتف بشاشة كبيرة <script>alert(1)</script>' }, price: 16999, salePrice: 14999, brand: 'Xiaomi',
    images: [{ url: 'https://cdn.example/redmi.jpg' }], variants: [{ stock: 2 }, { stock: 0 }] }]);
  const { status, html } = await seoPage(template, Product, '/product/redmi-note-13-pro');
  assert.equal(status, 200);
  assert.match(html, /<title>ريدمي نوت 13 برو \| ARAM Telecom<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/aramtelekom.com\/product\/redmi-note-13-pro" \/>/);
  assert.match(html, /og:image" content="https:\/\/cdn.example\/redmi.jpg"/);
  assert.match(html, /<h1[^>]*>ريدمي نوت 13 برو<\/h1>/);
  assert.match(html, /14\.999 ₺/);
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"Product"[\s\S]*?)<\/script>/)[1]);
  assert.equal(data.offers.price, '14999');
  assert.equal(data.offers.availability, 'https://schema.org/InStock');
  assert.ok(!html.includes('<script>alert(1)</script>'), 'product text is escaped');
});

test('unknown product answers 404, other pages keep their own titles', async () => {
  const Product = fakeProducts([]);
  assert.equal((await seoPage(template, Product, '/product/nothing-here')).status, 404);
  assert.match((await seoPage(template, Product, '/brand/samsung')).html, /<title>سامسونغ \| ARAM Telecom<\/title>/);
  assert.match((await seoPage(template, Product, '/shop', { category: 'used-phones' })).html, /<title>هواتف مستعملة \| ARAM Telecom<\/title>/);
  assert.match((await seoPage(template, Product, '/contact')).html, /<link rel="canonical" href="https:\/\/aramtelekom.com\/contact" \/>/);
  assert.equal((await seoPage(template, Product, '/cart')).html, template);
});
