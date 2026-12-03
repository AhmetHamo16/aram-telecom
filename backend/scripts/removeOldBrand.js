// Removes the old "Melora" brand from the database (settings, page content, categories, products)
// and fills in the ARAM store contact details (email, phone, WhatsApp) where they are missing.
// It also disables old @melora.com accounts, whose default passwords are in the public git history.
//
//   npm run cleanup:brand            -> report only, changes nothing
//   npm run cleanup:brand -- --apply -> apply the changes
//
// It never deletes products or orders. Old orders keep their MLR- invoice numbers because
// they are already issued receipts; they are only counted in the report.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
process.env.MONGODB_URI = require('../config/devDatabase').selectDatabase() || '';
const mongoose = require('mongoose');
const Setting = require('../models/Setting');
const Content = require('../models/Content');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

const APPLY = process.argv.includes('--apply');
const OLD = /melora|ميلورا|ميلوره/i;
const STORE_NAME = 'ARAM Telecom';
const STORE_EMAIL = 'aramtelekom@gmail.com';
const STORE_CONTACT = { email: STORE_EMAIL, phone: '05055600066', whatsapp: '905055600066' };
const PLACEHOLDER_EMAIL = 'info@aram-telecom.com';

// Replace the brand word only; the rest of the text stays as the admin wrote it.
const rebrand = (text) => text
  .replace(/melora\s+luxury/gi, STORE_NAME)
  .replace(/melora/gi, 'ARAM')
  .replace(/ميلورا|ميلوره/g, 'آرام');

// Walks a plain object and rebrands every string; returns the list of changed paths.
const rebrandDeep = (value, prefix, changes) => {
  if (typeof value === 'string') {
    if (!OLD.test(value)) return value;
    const next = rebrand(value);
    changes.push(`${prefix}: "${value.slice(0, 70)}" -> "${next.slice(0, 70)}"`);
    return next;
  }
  if (Array.isArray(value)) return value.map((item, i) => rebrandDeep(item, `${prefix}[${i}]`, changes));
  if (value && typeof value === 'object' && !(value instanceof Date) && !(value instanceof mongoose.Types.ObjectId)) {
    const out = {};
    for (const [key, item] of Object.entries(value)) out[key] = rebrandDeep(item, prefix ? `${prefix}.${key}` : key, changes);
    return out;
  }
  return value;
};

async function run() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set in backend/.env');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.log(APPLY ? 'Applying changes...\n' : 'Report only (add --apply to change the data)\n');

  // Settings: store name and email
  for (const settings of await Setting.find()) {
    const updates = {};
    if (OLD.test(settings.storeName || '')) updates.storeName = STORE_NAME;
    if (OLD.test(settings.storeEmail || '') || settings.storeEmail === PLACEHOLDER_EMAIL) updates.storeEmail = STORE_EMAIL;
    if (Object.keys(updates).length) {
      console.log('settings:', JSON.stringify(updates));
      if (APPLY) await Setting.updateOne({ _id: settings._id }, { $set: updates });
    }
  }

  // Page content (hero, about, footer, announcements, policies)
  for (const content of await Content.find().lean()) {
    const { _id, __v, createdAt, updatedAt, ...rest } = content;
    const changes = [];
    const next = rebrandDeep(rest, '', changes);
    if (changes.length) {
      changes.forEach((line) => console.log('content', line));
      if (APPLY) await Content.updateOne({ _id }, { $set: next });
    }
  }

  // Store contact details (only fields that are empty or still point to the old brand)
  for (const content of await Content.find().lean()) {
    const info = content.contactInfo || {};
    const set = {};
    for (const [key, value] of Object.entries(STORE_CONTACT)) {
      const current = String(info[key] || '');
      if (!current || OLD.test(current) || current === PLACEHOLDER_EMAIL || current.replace(/\D/g, '').endsWith('5057777723')) set[`contactInfo.${key}`] = value;
    }
    if (Object.keys(set).length) {
      console.log('contact:', JSON.stringify(set));
      if (APPLY) await Content.updateOne({ _id: content._id }, { $set: set });
    }
  }

  // Categories
  for (const category of await Category.find().lean()) {
    const changes = [];
    const name = rebrandDeep(category.name, 'name', changes);
    const description = rebrandDeep(category.description, 'description', changes);
    if (changes.length) {
      changes.forEach((line) => console.log(`category ${category.slug}`, line));
      if (APPLY) await Category.updateOne({ _id: category._id }, { $set: { name, description } });
    }
  }

  // Products: drop the old default brand, rebrand texts
  let productCount = 0;
  for (const product of await Product.find().lean()) {
    const changes = [];
    const set = {};
    const unset = {};
    if (OLD.test(product.specs?.brand || '')) { unset['specs.brand'] = ''; changes.push(`specs.brand "${product.specs.brand}" -> (empty)`); }
    if (OLD.test(product.brand || '')) { set.brand = ''; changes.push(`brand "${product.brand}" -> (empty)`); }
    for (const field of ['name', 'description', 'seo', 'tags']) {
      if (product[field] === undefined) continue;
      const before = changes.length;
      const next = rebrandDeep(product[field], field, changes);
      if (changes.length > before) set[field] = next;
    }
    if (changes.length) {
      productCount += 1;
      console.log(`product ${product.sku}:`, changes.join(' | '));
      if (APPLY) await Product.updateOne({ _id: product._id }, { ...(Object.keys(set).length ? { $set: set } : {}), ...(Object.keys(unset).length ? { $unset: unset } : {}) });
    }
  }

  // Old Melora accounts: their default passwords are in the public git history, so they must not stay usable.
  // They are disabled and signed out everywhere (not deleted, so their orders keep their owner).
  const oldAccounts = await User.find({ email: /@melora\.com$/i, isActive: { $ne: false } }).select('email role').lean();
  oldAccounts.forEach((u) => console.log(`account ${u.email} (${u.role}) -> disabled`));
  if (APPLY && oldAccounts.length) {
    await User.updateMany({ _id: { $in: oldAccounts.map((u) => u._id) } }, { $set: { isActive: false, lastLogoutAllDate: new Date() } });
  }

  const oldOrders = await Order.countDocuments({ invoiceNumber: /^MLR-/ });
  console.log(`\nProducts changed: ${productCount}`);
  console.log(`Old orders with MLR- invoice numbers (kept as issued): ${oldOrders}`);
  console.log(APPLY ? 'Done.' : 'Nothing was changed. Run again with --apply to apply.');
}

run()
  .catch((error) => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
