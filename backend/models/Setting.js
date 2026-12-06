const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
  cashierDiscountCap: { type: Number, min: 0, max: 100, default: 10 },
  codMaximum: { type: Number, min: 0, default: 0 },
  codDailyLimit: { type: Number, min: 0, validate: Number.isSafeInteger, default: 0 },
  storeName: {
    type: String,
    default: 'ARAM Telecom',
    required: true
  },
  storeEmail: {
    type: String,
    default: 'aramtelekom@gmail.com',
    required: true
  },
  currency: {
    type: String,
    default: 'TRY',
    enum: ['USD', 'TRY', 'SAR']
  },
  freeShippingThreshold: {
    type: Number,
    default: 2000
  },
  shippingCost: {
    type: Number,
    default: 25
  },
  monthlySalesTarget: {
    type: Number,
    default: 0,
    min: 0
  },
  weeklySalesTarget: {
    type: Number,
    default: 0,
    min: 0
  },
  dashboardRevenueAdjustment: {
    type: Number,
    default: 0
  },
  dashboardOrdersAdjustment: {
    type: Number,
    default: 0
  },
  notificationTone: {
    type: String,
    default: 'custom',
    enum: ['custom', 'message', 'luxury', 'classic', 'soft']
  },
  // Home page "Today's deal" strip. No product = rotate through discounted products daily.
  dailyDeal: {
    enabled: { type: Boolean, default: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    endsAt: { type: Date, default: null },
  },
  maintenanceMode: {
    type: Boolean,
    default: false
  },
}, { timestamps: true });

settingSchema.index({ updatedAt: -1 });

// Ensure it's treated as a singleton
settingSchema.pre('save', async function () {
  if (this.isNew) {
    const existingCount = await mongoose.models.Setting.countDocuments();
    if (existingCount > 0) {
      throw new Error('Only one Settings document can exist.');
    }
  }
});

module.exports = mongoose.model('Setting', settingSchema);
