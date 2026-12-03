// Removes the old bag store catalog (products and categories) from the database.
//
//   npm run cleanup:bags            -> report only, changes nothing
//   npm run cleanup:bags -- --apply -> delete what the report lists
//
// A product is removed when it sits in a category that is not one of the ARAM departments
// (config/catalog.js) or when its name is clearly a bag. Old categories are removed once they
// hold no products. Orders are never touched: they keep their own copy of each item.
// Run setup:catalog first so the ARAM departments exist.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
process.env.MONGODB_URI = require('../config/devDatabase').selectDatabase() || '';
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { catalogSections } = require('../config/catalog');

const APPLY = process.argv.includes('--apply');
const ARAM_SLUGS = new Set(catalogSections.map((section) => section.slug));
const BAG_WORDS = /\b(hand ?bags?|tote|clutch|backpack|purse|shoulder bag|crossbody|çanta)\b|حقيبة يد|حقائب|شنطة|شنط/i;

const label = (value) => (value && typeof value === 'object' ? value.en || value.ar || value.tr : value) || '';

async function run() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set in backend/.env');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.log(APPLY ? 'Deleting...\n' : 'Report only (add --apply to delete)\n');

  const categories = await Category.find().lean();
  const oldCategoryIds = new Set(categories.filter((c) => !ARAM_SLUGS.has(c.slug)).map((c) => String(c._id)));
  if (!categories.some((c) => ARAM_SLUGS.has(c.slug))) {
    throw new Error('No ARAM departments found. Run "npm run setup:catalog" first.');
  }

  const products = await Product.find().select('sku name category').lean();
  const toDelete = products.filter((p) => oldCategoryIds.has(String(p.category)) || BAG_WORDS.test(Object.values(p.name || {}).join(' ')));
  toDelete.forEach((p) => console.log(`product  ${p.sku}  ${label(p.name)}`));

  const deleteIds = new Set(toDelete.map((p) => String(p._id)));
  const stillUsed = new Set(products.filter((p) => !deleteIds.has(String(p._id))).map((p) => String(p.category)));
  const emptyOldCategories = categories.filter((c) => oldCategoryIds.has(String(c._id)) && !stillUsed.has(String(c._id)));
  emptyOldCategories.forEach((c) => console.log(`category ${c.slug}  ${label(c.name)}`));

  if (APPLY) {
    if (toDelete.length) await Product.deleteMany({ _id: { $in: toDelete.map((p) => p._id) } });
    if (emptyOldCategories.length) await Category.deleteMany({ _id: { $in: emptyOldCategories.map((c) => c._id) } });
  }

  console.log(`\nProducts: ${toDelete.length}, categories: ${emptyOldCategories.length}`);
  console.log(APPLY ? 'Deleted. Product photos on Cloudinary were left in place.' : 'Nothing was changed. Review the list, then run again with --apply.');
}

run()
  .catch((error) => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
