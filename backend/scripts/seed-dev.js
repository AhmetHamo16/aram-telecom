// Development fixtures only. Never load the application's production .env.
const mongoose = require('mongoose');
const { localUri, isDevDatabase } = require('../config/devDatabase');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { catalogSections } = require('../config/catalog');

async function seed() {
  if (process.env.NODE_ENV === 'production' || !isDevDatabase() ||
      (process.env.MONGODB_URI && process.env.MONGODB_URI !== localUri)) {
    throw new Error('Refusing seed: set ARAM_DEV_DB=1 to seed the local aram_dev database');
  }
  await mongoose.connect(localUri, { serverSelectionTimeoutMS: 5000 });

  const categories = catalogSections.map((section, index) => ({ ...section, orderIndex: index }));
  const brandsBySection = {
    phones: ['Apple', 'Samsung', 'Xiaomi', 'Huawei'],
    'used-phones': ['Apple', 'Samsung', 'Xiaomi'],
    playstation: ['Sony'],
  };
  const isPhone = (slug) => slug === 'phones' || slug === 'used-phones';

  for (const cat of categories) {
    const category = await Category.findOneAndUpdate({ slug: cat.slug }, {
      $setOnInsert: { slug: cat.slug, isDemo: true, name: { en: cat.en, ar: cat.ar, tr: cat.tr }, orderIndex: cat.orderIndex }
    }, { upsert: true, returnDocument: 'after' });

    // Create demo products for each category
    const productCount = isPhone(cat.slug) ? 10 : 4;
    const brands = brandsBySection[cat.slug] || ['Anker', 'Baseus', 'Samsung', 'Apple', 'JBL'];
    const conditions = cat.slug === 'used-phones' ? ['used', 'refurbished'] : ['new'];
    const colors = ['Black', 'White', 'Blue', 'Silver', 'Gold', 'Green', 'Purple', 'Red'];
    const storages = ['64GB', '128GB', '256GB', '512GB', '1TB'];

    for (let n = 1; n <= productCount; n++) {
      const sku = `DEMO-${cat.slug.toUpperCase()}-${String(n).padStart(3, '0')}`;
      if (await Product.exists({ sku })) continue;

      const brand = brands[Math.floor(Math.random() * brands.length)];
      const condition = conditions[Math.floor(Math.random() * conditions.length)];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const storage = storages[Math.floor(Math.random() * storages.length)];
      const basePrice = isPhone(cat.slug) ? 8000 + Math.random() * 40000 : cat.slug === 'playstation' ? 2000 + Math.random() * 25000 : 150 + Math.random() * 1500;

      const name = {
        en: `Demo ${brand} ${cat.en} ${n}`,
        ar: `تجريبي ${brand} ${cat.ar} ${n}`,
        tr: `Demo ${brand} ${cat.tr} ${n}`
      };

      const variants = colors.slice(0, 3).flatMap(c =>
        storages.slice(0, 3).map(s => ({
          color: c,
          size: s,
          sku: `${sku}-${c}-${s}`,
          stock: Math.floor(Math.random() * 10) + 1,
          salePrice: Math.random() > 0.7 ? Math.round(basePrice * 0.9) : undefined
        }))
      );

      await Product.create({
        sku,
        slug: sku.toLowerCase(),
        isDemo: true,
        category: category._id,
        name,
        description: name,
        brand,
        condition,
        price: Math.round(basePrice),
        salePrice: Math.random() > 0.7 ? Math.round(basePrice * 0.85) : undefined,
        costPrice: Math.round(basePrice * 0.6),
        availableColors: colors.slice(0, 3),
        availableSizes: storages.slice(0, 3),
        specs: {
          model: `${brand} Model ${n}`,
          year: 2023 + Math.floor(Math.random() * 2),
          storage,
          ram: ['4GB', '6GB', '8GB', '12GB', '16GB'][Math.floor(Math.random() * 5)],
          screenSize: ['5.4"', '6.1"', '6.7"'][Math.floor(Math.random() * 3)],
          screenType: ['OLED', 'AMOLED', 'LCD'][Math.floor(Math.random() * 3)],
          battery: `${3000 + Math.floor(Math.random() * 2000)} mAh`,
          network: Math.random() > 0.3 ? '5G' : '4G LTE',
          os: brand === 'Apple' ? 'iOS 17' : 'Android 14',
          processor: brand === 'Apple' ? 'A17 Pro' : brand === 'Samsung' ? 'Snapdragon 8 Gen 3' : 'Dimensity 9200',
          colors: colors.slice(0, 3),
          warranty: condition === 'new' ? '2 years official' : '6 months store warranty',
          batteryHealth: condition === 'new' ? undefined : 80 + Math.floor(Math.random() * 20),
          features: ['FaceID', 'Fingerprint', 'Water resistant', 'Fast charging'].slice(0, 2 + Math.floor(Math.random() * 3))
        },
        variants,
        stock: 0,
        badges: condition === 'new' ? ['New'] : condition === 'refurbished' ? ['Sale'] : [],
        isActive: true,
        isFeatured: n <= 3
      });
    }
  }
  console.log('Development fixtures:', await Product.countDocuments({ isDemo: true }));
}
seed().catch(error => { console.error(error.name, 'Development seed refused or failed'); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());