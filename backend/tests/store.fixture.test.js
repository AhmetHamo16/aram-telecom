// Fixture suite for stock returns, option prices and admin rules. Uses an in-memory database only.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const svc = require('../services/orderService');
const Product = require('../models/Product'), Order = require('../models/Order');
const Shift = require('../models/CashierShift'), Category = require('../models/Category');
const Setting = require('../models/Setting');
const productController = require('../controllers/productController');
const categoryController = require('../controllers/categoryController');
const settingsController = require('../controllers/settingsController');
const oid = () => new mongoose.Types.ObjectId();

// Calls a controller the way Express would and returns { status, body }.
const call = (handler, req) => new Promise((resolve, reject) => {
  const res = { statusCode: 200, status(code) { this.statusCode = code; return this; },
    json(body) { resolve({ status: this.statusCode, body }); return this; } };
  Promise.resolve(handler({ params: {}, query: {}, body: {}, headers: {}, ...req }, res)).catch(reject);
});

test('store rules', async (t) => {
  const db = await MongoMemoryServer.create();
  try {
    await mongoose.connect(db.getUri('store'));
    await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
    const admin = { _id: oid(), role: 'admin' }, cashier = { _id: oid(), role: 'cashier' }, other = { _id: oid(), role: 'cashier' };
    const make = (extra = {}) => Product.create({ name: { ar: 'منتج', en: 'Fixture' }, description: { en: 'Fixture' }, category: oid(),
      price: 250, sku: randomUUID(), slug: randomUUID(), stock: 10, ...extra });
    const address = { fullName: 'Fixture Buyer', email: 'buyer@example.invalid', phone: '+15555551000',
      street: 'Fixture Street', city: 'Bursa', country: 'TR', zipCode: '16000' };
    const web = (items) => svc.create('web', { items, shippingAddress: address }, null, randomUUID());
    const pos = (items, user = cashier, extra = {}) => svc.create('pos', { items, payment: { method: 'cash' }, ...extra }, user, randomUUID());
    const reject = (promise, code) => assert.rejects(promise, (e) => e.code === code);
    await Shift.create({ cashier: cashier._id }); await Shift.create({ cashier: other._id }); await Shift.create({ cashier: admin._id });

    await t.test('an option with sale price 0 sells at the product price, never free', async () => {
      const p = await make({ variants: [{ color: 'Black', size: 'Standard', stock: 3, salePrice: 0, sku: randomUUID() },
        { color: 'Blue', size: 'Standard', stock: 3, salePrice: 199, sku: randomUUID() }] });
      const [black, blue] = p.variants;
      assert.equal((await pos([{ product: p.id, variant: String(black._id), quantity: 1 }])).order.total, 250);
      assert.equal((await pos([{ product: p.id, variant: String(blue._id), quantity: 1 }])).order.total, 199);
    });

    await t.test('a product sale price above the normal price is ignored', async () => {
      const p = await make({ salePrice: 300 });
      assert.equal((await pos([{ product: p.id, quantity: 1 }])).order.total, 250);
      const q = await make({ salePrice: 200 });
      assert.equal((await pos([{ product: q.id, quantity: 1 }])).order.total, 200);
    });

    await t.test('cancelling an order whose product was deleted still works', async () => {
      const gone = await make(), kept = await make();
      const { order } = await web([{ product: gone.id, quantity: 1 }, { product: kept.id, quantity: 2 }]);
      assert.equal((await Product.findById(kept.id)).stock, 8);
      await Product.findByIdAndDelete(gone.id);
      const cancelled = await svc.transition(order.id, 'admin', { status: 'cancelled' }, admin);
      assert.equal(cancelled.status, 'cancelled');
      assert.equal((await Product.findById(kept.id)).stock, 10, 'the remaining product gets its stock back');
    });

    await t.test('cancelling after a colour was removed still works', async () => {
      const p = await make({ variants: [{ color: 'Red', size: 'Standard', stock: 2, sku: randomUUID() }] });
      const { order } = await web([{ product: p.id, variant: String(p.variants[0]._id), quantity: 1 }]);
      await Product.updateOne({ _id: p.id }, { $set: { variants: [{ color: 'Green', size: 'Standard', stock: 5, sku: randomUUID() }] } });
      assert.equal((await svc.transition(order.id, 'admin', { status: 'cancelled' }, admin)).status, 'cancelled');
    });

    await t.test('a returned order puts the option stock back', async () => {
      const p = await make({ variants: [{ color: 'Navy', size: '256GB', stock: 4, sku: randomUUID() }] });
      const variant = String(p.variants[0]._id);
      const { order } = await web([{ product: p.id, variant, quantity: 1 }]);
      assert.equal((await Product.findById(p.id)).variants[0].stock, 3);
      for (const status of ['confirmed', 'shipped', 'delivered', 'returned']) await svc.transition(order.id, 'admin', { status }, admin);
      assert.equal((await Product.findById(p.id)).variants[0].stock, 4);
    });

    await t.test('status can only move forward along the allowed steps', async () => {
      const p = await make();
      const { order } = await web([{ product: p.id, quantity: 1 }]);
      await reject(svc.transition(order.id, 'admin', { status: 'delivered' }, admin), 'INVALID_TRANSITION');
      await reject(svc.transition(order.id, 'admin', { status: 'returned' }, admin), 'INVALID_TRANSITION');
      for (const status of ['confirmed', 'shipped', 'delivered']) await svc.transition(order.id, 'admin', { status }, admin);
      await reject(svc.transition(order.id, 'admin', { status: 'cancelled' }, admin), 'INVALID_TRANSITION');
      assert.equal((await Order.findById(order.id)).payment.status, 'paid', 'cash on delivery is paid once delivered');
    });

    await t.test('a cashier cannot cancel another cashier\'s sale', async () => {
      const p = await make();
      const { order } = await pos([{ product: p.id, quantity: 1 }], other);
      await reject(svc.transition(order.id, 'void', {}, cashier), 'FORBIDDEN');
      await svc.transition(order.id, 'void', {}, other);
      assert.equal((await Product.findById(p.id)).stock, 10);
    });

    await t.test('the cashier discount cap and reason are enforced', async () => {
      const p = await make();
      await Setting.deleteMany({}); await Setting.create({ cashierDiscountCap: 10 });
      const items = [{ product: p.id, quantity: 1 }];
      await reject(pos(items, cashier, { discount: { type: 'percentage', value: 10, reason: ' ' } }), 'DISCOUNT_REASON_REQUIRED');
      await reject(pos(items, cashier, { discount: { type: 'percentage', value: 11, reason: 'Regular' } }), 'DISCOUNT_LIMIT');
      assert.equal((await pos(items, cashier, { discount: { type: 'percentage', value: 10, reason: 'Regular' } })).order.total, 225);
    });

    await t.test('clearing the sale price in the admin removes the discount', async () => {
      const p = await make({ salePrice: 199 });
      const r = await call(productController.updateProduct, { params: { id: p.id }, body: { salePrice: '' }, user: admin });
      assert.equal(r.status, 200);
      assert.equal((await Product.findById(p.id)).salePrice, null);
    });

    await t.test('a duplicated product is a hidden draft with no stock or reviews', async () => {
      const p = await make({ isActive: true, isFeatured: true, rating: 5, reviewCount: 3,
        variants: [{ color: 'Black', size: 'Standard', stock: 6, sku: randomUUID() }] });
      const r = await call(productController.duplicateProduct, { params: { id: p.id }, user: admin });
      assert.equal(r.status, 201);
      const copy = await Product.findById(r.body.data._id);
      assert.equal(copy.isActive, false); assert.equal(copy.isFeatured, false);
      assert.equal(copy.rating, 0); assert.equal(copy.reviewCount, 0);
      assert.equal(copy.variants[0].stock, 0);
      assert.notEqual(String(copy.variants[0]._id), String(p.variants[0]._id));
      assert.match(copy.name.ar, /نسخة/);
    });

    await t.test('a category that still has products cannot be deleted', async () => {
      const cat = await Category.create({ name: { ar: 'فئة', en: 'Fixture category', tr: 'Kategori' }, slug: randomUUID() });
      const p = await make({ category: cat._id });
      const blocked = await call(categoryController.deleteCategory, { params: { id: String(cat._id) } });
      assert.equal(blocked.status, 409); assert.equal(blocked.body.code, 'CATEGORY_HAS_PRODUCTS'); assert.equal(blocked.body.count, 1);
      await Product.findByIdAndDelete(p.id);
      assert.equal((await call(categoryController.deleteCategory, { params: { id: String(cat._id) } })).status, 200);
    });

    await t.test('visitors only get the public settings', async () => {
      await Setting.deleteMany({}); await Setting.create({ monthlySalesTarget: 5000, cashierDiscountCap: 10 });
      const visitor = await call(settingsController.getSettings, {});
      assert.deepEqual(Object.keys(visitor.body.data).sort(), ['currency', 'dailyDeal', 'freeShippingThreshold', 'shippingCost', 'storeName'].filter((k) => k in visitor.body.data).sort());
      assert.equal(visitor.body.data.monthlySalesTarget, undefined);
      const staff = await call(settingsController.getSettings, { user: admin });
      assert.equal(staff.body.data.monthlySalesTarget, 5000);
      const expired = await call(settingsController.getSettings, { headers: { authorization: 'Bearer expired.token.value' } });
      assert.equal(expired.status, 401);
    });
  } finally { await mongoose.disconnect(); await db.stop(); }
});
