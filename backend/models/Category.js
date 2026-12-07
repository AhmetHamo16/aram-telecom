const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  isDemo: { type: Boolean, default: false },
  name: {
    ar: { type: String, required: true },
    tr: { type: String, required: true },
    en: { type: String, required: true }
  },
  slug: { type: String, required: true, unique: true },
  image: { type: String },
  icon: { type: String },
  orderIndex: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  // Added from the cashier for the shop's own items: never listed on the online store.
  storeOnly: { type: Boolean, default: false, index: true }
}, { timestamps: true });

categorySchema.index({ isActive: 1, orderIndex: 1 });

module.exports = mongoose.model('Category', categorySchema);
