const mongoose = require('mongoose');
const { splitColors } = require('../utils/colors');

const CONDITIONS = ['new', 'used', 'refurbished'];

// A variant is one sellable combination, e.g. "Black / 256GB" for a phone
// or "White / Standard edition" for a PlayStation console.
// `size` holds the capacity / edition label; the name is kept for compatibility
// with existing orders, carts and stored products.
const variantSchema = new mongoose.Schema({
  color: { type: String, required: true, trim: true },
  size: { type: String, trim: true, default: 'Standard' },
  sku: { type: String, required: true, trim: true },
  // Scanner code for this exact colour / capacity (optional, unique across the catalog).
  barcode: { type: String, trim: true },
  stock: { type: Number, required: true, default: 0, min: 0 },
  image: { type: String },
  salePrice: { type: Number, min: 0 }
});

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  altText: { type: String, default: '' },
  isMain: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 },
  // Colour this picture shows, so choosing that colour on the product page jumps to it.
  color: { type: String, default: '' }
});

const productSchema = new mongoose.Schema({
  isDemo: { type: Boolean, default: false },
  name: {
    ar: { type: String },
    tr: { type: String },
    en: { type: String, required: true }
  },
  description: {
    ar: { type: String },
    tr: { type: String },
    en: { type: String, required: true }
  },

  // Top-level copies of brand and condition for fast filtering.
  // They are kept in sync with specs.brand / specs.condition (see hooks and productController).
  brand: { type: String, trim: true, default: '', index: true },
  condition: { type: String, enum: CONDITIONS, default: 'new', index: true },

  price: { type: Number, required: true, min: 0 },
  salePrice: { type: Number, min: 0 },
  costPrice: { type: Number, default: 0, min: 0 },

  images: [imageSchema],

  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },

  availableColors: [{ type: String }],
  // Capacities / editions offered (e.g. 128GB, 256GB, Digital Edition)
  availableSizes: [{ type: String }],

  specs: {
    brand: { type: String, trim: true },
    model: { type: String, trim: true },          // iPhone 15 Pro, Galaxy S24, PS5 Slim
    year: { type: Number },
    condition: { type: String, enum: CONDITIONS }, // mirrored to top-level `condition`
    batteryHealth: { type: Number, min: 0, max: 100 }, // used phones, %
    storage: { type: String, trim: true },
    ram: { type: String, trim: true },

    screenSize: { type: String },
    screenType: { type: String },
    resolution: { type: String },
    refreshRate: { type: String },

    rearCamera: { type: String },
    frontCamera: { type: String },

    battery: { type: String },
    charging: { type: String },

    network: { type: String },
    simType: { type: String },

    os: { type: String },
    processor: { type: String },

    // Gaming consoles
    platform: { type: String },  // PS5, PS4, Xbox Series X…
    edition: { type: String },   // Disc, Digital, Slim, Pro

    // Accessories
    material: { type: String },
    compatiblePhones: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],

    dimensions: {
      height: { type: Number },
      width: { type: Number },
      depth: { type: Number }
    },
    weight: { type: Number },
    buildMaterial: { type: String },
    colors: [{ type: String }],

    barcode: { type: String, trim: true },
    origin: { type: String },
    warranty: { type: String },
    boxContents: { type: String },
    features: [{ type: String }],

    installmentAvailable: { type: Boolean },
    compatibleAccessories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }]
  },

  sku: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, required: true, index: true },
  stock: { type: Number, default: 0, min: 0 },

  variants: [variantSchema],

  stockControl: {
    totalStock: { type: Number, default: 0, min: 0 },
    lowStockAlert: { type: Boolean, default: false },
    stockHistory: [{
      action: { type: String, enum: ['RESTOCK', 'ADJUST', 'SALE', 'RETURN', 'INIT', 'REMOVE'] },
      quantity: { type: Number },
      date: { type: Date, default: Date.now },
      note: { type: String },
      by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }]
  },

  seo: {
    metaTitle: { type: String },
    metaDescription: { type: String },
    ogImage: { type: String }
  },

  isPublished: { type: Boolean, default: true },
  publishDate: { type: Date, default: Date.now },
  badges: [{ type: String, enum: ['Featured', 'New', 'Sale', 'Best Seller', 'Coming Soon'] }],
  isActive: { type: Boolean, default: true, index: true },
  // Sold at the counter only: hidden from the online shop, still listed in the POS.
  storeOnly: { type: Boolean, default: false, index: true },
  // Who added the product, so the owner can tell cashier additions apart.
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdByRole: { type: String, default: '' },
  isFeatured: { type: Boolean, default: false },

  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  tags: [{ type: String }]
}, { timestamps: true });

const unique = (values) => [...new Set(values.map((value) => String(value || '').trim()).filter(Boolean))];

productSchema.pre('validate', function () {
  for (const field of ['name', 'description']) {
    const value = this[field] || {};
    if (!String(value.en || '').trim()) {
      const fallback = [value.ar, value.tr].map((v) => String(v || '').trim()).find(Boolean);
      if (fallback) this.set(`${field}.en`, fallback);
    }
  }
  if (this.specs?.brand && !this.brand) this.brand = this.specs.brand;
  if (this.specs?.condition && CONDITIONS.includes(this.specs.condition)) this.condition = this.specs.condition;

  if (this.availableColors?.length) this.availableColors = splitColors(this.availableColors);
  if (this.variants?.length) {
    this.stockControl.totalStock = this.variants.reduce((total, variant) => total + (variant.stock || 0), 0);
    this.availableColors = unique([...(this.availableColors || []), ...this.variants.map((variant) => variant.color)]);
    this.availableSizes = unique([
      ...(this.availableSizes || []),
      ...this.variants.map((variant) => variant.size).filter((size) => size && size !== 'Standard')
    ]);
  }
});

productSchema.index({ 'variants._id': 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ 'specs.barcode': 1 });
productSchema.index({ 'variants.barcode': 1 });
productSchema.index({ 'specs.compatiblePhones': 1 });
productSchema.index({ price: 1 });
productSchema.index({
  'name.en': 'text',
  'name.ar': 'text',
  'name.tr': 'text',
  'description.en': 'text',
  'description.ar': 'text',
  'description.tr': 'text',
  'specs.model': 'text',
  brand: 'text'
});

productSchema.statics.CONDITIONS = CONDITIONS;

module.exports = mongoose.model('Product', productSchema);
