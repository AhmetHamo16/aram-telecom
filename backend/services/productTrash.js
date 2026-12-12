// Deleting a product moves it to the trash instead of erasing it. It can be restored for
// TRASH_DAYS days; after that purgeExpiredTrash() removes it for good (and its unused images).
const Product = require('../models/Product');
const DeletedProduct = require('../models/DeletedProduct');
require('../models/User'); // listTrash() populates deletedBy
const { safeDestroy } = require('../config/cloudinary');

const TRASH_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const toIds = (ids) => (Array.isArray(ids) ? ids : [ids]).map(String);

// Moves the products to the trash. The copy is written before the product is removed, so a
// failure half way can leave a duplicate in the trash but never loses a product.
async function trashProducts(ids, userId) {
  const products = await Product.find({ _id: { $in: toIds(ids) } }).lean();
  if (!products.length) return [];
  const now = new Date();
  await DeletedProduct.collection.insertMany(products.map((doc) => ({
    doc, deletedBy: userId || null, deletedAt: now,
  })));
  await Product.deleteMany({ _id: { $in: products.map((p) => p._id) } });
  return products;
}

async function listTrash() {
  const entries = await DeletedProduct.find().sort({ deletedAt: -1 })
    .populate('deletedBy', 'name email').lean();
  return entries.map(({ _id, doc, deletedBy, deletedAt }) => ({
    _id,
    productId: doc._id,
    name: doc.name,
    sku: doc.sku,
    price: doc.price,
    image: doc.images?.[0]?.url || doc.images?.[0] || null,
    deletedBy,
    deletedAt,
    purgeAt: new Date(new Date(deletedAt).getTime() + TRASH_DAYS * DAY_MS),
  }));
}

// Puts a trashed product back with its original _id. If another product took its SKU or
// slug meanwhile, a suffix is added rather than failing.
async function restoreProduct(trashId) {
  const entry = await DeletedProduct.findById(trashId).lean();
  if (!entry) return null;
  const doc = { ...entry.doc };
  if (await Product.exists({ _id: doc._id })) {
    await DeletedProduct.deleteOne({ _id: entry._id });
    return Product.findById(doc._id).lean();
  }
  const suffix = Date.now().toString().slice(-4);
  if (doc.sku && await Product.exists({ sku: doc.sku })) doc.sku = `${doc.sku}-R${suffix}`;
  if (doc.slug && await Product.exists({ slug: doc.slug })) doc.slug = `${doc.slug}-r${suffix}`;
  await Product.collection.insertOne(doc);
  await DeletedProduct.deleteOne({ _id: entry._id });
  return doc;
}

// True when a live or trashed product still uses this image URL.
const imageInUse = async (url) =>
  Boolean(await Product.exists({ 'images.url': url })) ||
  Boolean(await DeletedProduct.exists({ 'doc.images.url': url }));

async function purgeExpiredTrash({ destroyImage = safeDestroy, extractPublicId } = {}) {
  const cutoff = new Date(Date.now() - TRASH_DAYS * DAY_MS);
  const expired = await DeletedProduct.find({ deletedAt: { $lt: cutoff } }).lean();
  if (!expired.length) return 0;
  await DeletedProduct.deleteMany({ _id: { $in: expired.map((e) => e._id) } });
  if (extractPublicId) {
    const urls = new Set(expired.flatMap((e) => (e.doc.images || []).map((img) => (typeof img === 'string' ? img : img?.url))));
    for (const url of urls) {
      const publicId = extractPublicId(url);
      if (publicId && !(await imageInUse(url))) await destroyImage(publicId).catch(() => {});
    }
  }
  return expired.length;
}

module.exports = { TRASH_DAYS, trashProducts, listTrash, restoreProduct, purgeExpiredTrash, imageInUse };
