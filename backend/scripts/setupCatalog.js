// Creates any missing ARAM store departments (categories). Safe to run more than once:
// existing categories are matched by slug or English name and are never overwritten.
//
//   npm run setup:catalog
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const mongoose = require('mongoose');
const Category = require('../models/Category');
const { catalogSections } = require('../config/catalog');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function run() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set in backend/.env');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });

  let created = 0;
  for (const [index, section] of catalogSections.entries()) {
    const existing = await Category.findOne({
      $or: [{ slug: section.slug }, { 'name.en': new RegExp(`^${escapeRegex(section.en)}$`, 'i') }],
    });
    if (existing) {
      console.log(`exists   ${section.slug}  (${existing.name?.en})`);
      continue;
    }
    await Category.create({
      slug: section.slug,
      name: { en: section.en, ar: section.ar, tr: section.tr },
      orderIndex: index,
      isActive: true,
    });
    created += 1;
    console.log(`created  ${section.slug}`);
  }
  console.log(`Done. ${created} categor${created === 1 ? 'y' : 'ies'} created.`);

  // Production runs with autoIndex off: create any missing indexes (never drops existing ones or data).
  for (const name of ['Product', 'Category', 'Order', 'User']) {
    require(`../models/${name}`);
    await mongoose.model(name).createIndexes().catch((error) => console.warn(`${name} indexes: ${error.message}`));
  }
  console.log('Indexes are up to date.');
}

run()
  .catch((error) => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
