// Product pictures can be tagged with a colour, and hand-typed colour lists are split.
// Uses an in-memory database only.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Product = require('../models/Product');
const productController = require('../controllers/productController');
const { splitColors } = require('../utils/colors');
const oid = () => new mongoose.Types.ObjectId();

const call = (handler, req) => new Promise((resolve, reject) => {
  const res = { statusCode: 200, status(code) { this.statusCode = code; return this; },
    json(body) { resolve({ status: this.statusCode, body }); return this; } };
  Promise.resolve(handler({ params: {}, query: {}, body: {}, headers: {}, ...req }, res)).catch(reject);
});

test('splitColors handles the ways colours are typed', () => {
  assert.deepEqual(splitColors('برغندي...اسود...ابيض ...سماوي'), ['برغندي', 'اسود', 'ابيض', 'سماوي']);
  assert.deepEqual(splitColors(['بيج و اورنج']), ['بيج', 'اورنج']);
  assert.deepEqual(splitColors('ازرق فاتح\nوردي'), ['ازرق فاتح', 'وردي']);
});

test('image colours', async (t) => {
  const db = await MongoMemoryServer.create();
  try {
    await mongoose.connect(db.getUri('imagecolors'));
    await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
    const admin = { _id: oid(), role: 'admin' };
    const base = () => ({ name: { en: 'Cover' }, description: { en: 'x' }, category: String(oid()), price: 100, sku: randomUUID(), slug: randomUUID(), stock: 2 });

    await t.test('new uploads keep the colour chosen for them, and colour lists are split on save', async () => {
      const r = await call(productController.createProduct, { user: admin, protocol: 'https', get: () => 'aramtelekom.com',
        body: { ...base(), availableColors: JSON.stringify(['اسود .. بني']), newImageColors: JSON.stringify(['', 'بني']) },
        files: [{ filename: 'a.jpg', path: 'uploads/a.jpg' }, { filename: 'b.jpg', path: 'uploads/b.jpg' }] });
      assert.equal(r.status, 201, JSON.stringify(r.body));
      const p = await Product.findById(r.body.data._id).lean();
      assert.deepEqual(p.images.map((i) => i.color), ['', 'بني']);
      assert.deepEqual(p.availableColors, ['اسود', 'بني']);
    });

    await t.test('editing keeps and changes the colour of existing pictures', async () => {
      const p = await Product.create({ ...base(), images: [{ url: 'https://x.test/1.jpg' }, { url: 'https://x.test/2.jpg', color: 'اسود' }] });
      const r = await call(productController.updateProduct, { user: admin, params: { id: String(p._id) },
        body: { existingImages: JSON.stringify([{ url: 'https://x.test/1.jpg', color: 'ابيض' }, { url: 'https://x.test/2.jpg', color: 'اسود' }]) } });
      assert.equal(r.status, 200, JSON.stringify(r.body));
      const saved = await Product.findById(p._id).lean();
      assert.deepEqual(saved.images.map((i) => i.color), ['ابيض', 'اسود']);
    });
  } finally {
    await mongoose.disconnect();
    await db.stop();
  }
});
