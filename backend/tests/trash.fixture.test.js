// Deleted products go to the trash, can be restored, and are purged after 30 days.
// Uses an in-memory database only.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Product = require('../models/Product');
const DeletedProduct = require('../models/DeletedProduct');
const AdminActivityLog = require('../models/AdminActivityLog');
const productController = require('../controllers/productController');
const { purgeExpiredTrash } = require('../services/productTrash');
const oid = () => new mongoose.Types.ObjectId();

const call = (handler, req) => new Promise((resolve, reject) => {
  const res = { statusCode: 200, status(code) { this.statusCode = code; return this; },
    json(body) { resolve({ status: this.statusCode, body }); return this; } };
  Promise.resolve(handler({ params: {}, query: {}, body: {}, headers: {}, ...req }, res)).catch(reject);
});
const settle = () => new Promise((r) => setTimeout(r, 50)); // activity logs are written without waiting

test('product trash', async (t) => {
  const db = await MongoMemoryServer.create();
  try {
    await mongoose.connect(db.getUri('trash'));
    await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
    const admin = { _id: oid(), role: 'admin' };
    const make = (extra = {}) => Product.create({ name: { en: 'Galaxy Fixture' }, description: { en: 'x' }, category: oid(),
      price: 100, sku: randomUUID(), slug: randomUUID(), stock: 2,
      images: [{ url: 'https://res.cloudinary.com/demo/image/upload/v1/aram/products/fixture.jpg' }], ...extra });

    await t.test('delete moves the product to the trash and logs who did it', async () => {
      const p = await make();
      const r = await call(productController.deleteProduct, { params: { id: String(p._id) }, user: admin });
      assert.equal(r.status, 200);
      assert.equal(await Product.exists({ _id: p._id }), null);
      const entry = await DeletedProduct.findOne({ 'doc._id': p._id }).lean();
      assert.ok(entry, 'product is in the trash');
      assert.equal(String(entry.deletedBy), String(admin._id));
      await settle();
      assert.ok(await AdminActivityLog.exists({ action: 'PRODUCT_DELETE', admin: admin._id }));
    });

    await t.test('restore puts the product back with the same id, dates and category', async () => {
      const p = await make();
      await call(productController.deleteProduct, { params: { id: String(p._id) }, user: admin });
      const entry = await DeletedProduct.findOne({ 'doc._id': p._id }).lean();
      const r = await call(productController.restoreFromTrash, { params: { id: String(entry._id) }, user: admin });
      assert.equal(r.status, 200);
      const back = await Product.findById(p._id).lean();
      assert.ok(back, 'product is back');
      assert.equal(String(back.category), String(p.category));
      assert.ok(back.category instanceof mongoose.Types.ObjectId, 'ObjectIds survive the round trip');
      assert.ok(back.createdAt instanceof Date, 'dates survive the round trip');
      assert.equal(await DeletedProduct.exists({ _id: entry._id }), null);
    });

    await t.test('restore renames the SKU when a new product took it', async () => {
      const p = await make();
      await call(productController.deleteProduct, { params: { id: String(p._id) }, user: admin });
      await make({ sku: p.sku });
      const entry = await DeletedProduct.findOne({ 'doc._id': p._id }).lean();
      const r = await call(productController.restoreFromTrash, { params: { id: String(entry._id) }, user: admin });
      assert.equal(r.status, 200);
      const back = await Product.findById(p._id).lean();
      assert.notEqual(back.sku, p.sku);
      assert.ok(back.sku.startsWith(p.sku));
    });

    await t.test('bulk delete trashes every selected product', async () => {
      const a = await make(), b = await make();
      const r = await call(productController.bulkAction, { body: { action: 'DELETE', productIds: [String(a._id), String(b._id)] }, user: admin });
      assert.equal(r.status, 200);
      assert.equal(await Product.countDocuments({ _id: { $in: [a._id, b._id] } }), 0);
      assert.equal(await DeletedProduct.countDocuments({ 'doc._id': { $in: [a._id, b._id] } }), 2);
    });

    await t.test('the trash list shows deleted products with their purge date', async () => {
      const r = await call(productController.getTrash, { user: admin });
      assert.equal(r.status, 200);
      assert.ok(r.body.data.length >= 2);
      assert.ok(r.body.data[0].purgeAt > r.body.data[0].deletedAt);
    });

    await t.test('entries older than 30 days are purged; their images only when unused', async () => {
      const p = await make();
      await call(productController.deleteProduct, { params: { id: String(p._id) }, user: admin });
      await DeletedProduct.updateOne({ 'doc._id': p._id }, { deletedAt: new Date(Date.now() - 31 * 864e5) });
      const destroyed = [];
      const purged = await purgeExpiredTrash({ destroyImage: async (id) => destroyed.push(id), extractPublicId: productController.extractPublicId });
      assert.equal(purged, 1);
      assert.equal(await DeletedProduct.exists({ 'doc._id': p._id }), null);
      // Other live products still use the same image URL, so it must stay.
      assert.deepEqual(destroyed, []);
    });
  } finally {
    await mongoose.disconnect();
    await db.stop();
  }
});
