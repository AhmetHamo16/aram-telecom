const mongoose = require('mongoose');

// Goods taken out of stock by hand (damaged, returned to the supplier, used in the shop...).
// Sales and order returns are not logged here: they live on the orders themselves.
const REASONS = ['damaged', 'supplier_return', 'shop_use', 'lost', 'gift', 'other'];

const stockMovementSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  productName: { type: String, default: '' },
  variant: { type: mongoose.Schema.Types.ObjectId, default: null },
  option: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  reason: { type: String, enum: REASONS, default: 'other' },
  note: { type: String, default: '', maxlength: 300 },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, default: '' },
  role: { type: String, default: '' }
}, { timestamps: true });

stockMovementSchema.index({ createdAt: -1 });
stockMovementSchema.statics.REASONS = REASONS;

module.exports = mongoose.model('StockMovement', stockMovementSchema);
