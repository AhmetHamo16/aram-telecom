const Coupon = require('../models/Coupon');

const calculateCouponDiscount = (coupon, purchaseAmount, shippingCost = 0) => {
  if (!coupon) return 0;

  if (coupon.discountType === 'percentage') {
    return Number(((purchaseAmount * coupon.discountValue) / 100).toFixed(2));
  }

  if (coupon.discountType === 'fixed') {
    return Math.min(Number(coupon.discountValue || 0), Number(purchaseAmount || 0));
  }

  if (coupon.discountType === 'free_shipping') {
    return Number(shippingCost || 0);
  }

  return 0;
};

// @desc    Validate coupon (guests allowed; per-customer limits are enforced again when the order is placed)
// @route   POST /api/coupons/validate
// @access  Public
exports.validateCoupon = async (req, res) => {
  try {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const purchaseAmount = Math.max(0, Number(req.body?.purchaseAmount) || 0);
    const shippingCost = Math.max(0, Number(req.body?.shippingCost) || 0);
    const reject = (status, errorCode, message) => res.status(status).json({ success: false, code: errorCode, message });

    if (!code) return reject(400, 'COUPON_INVALID', 'Invalid coupon code');

    const coupon = await Coupon.findOne({ code, isActive: true });
    if (!coupon) return reject(404, 'COUPON_INVALID', 'Invalid coupon code');
    if (new Date() > new Date(coupon.expiryDate)) return reject(400, 'COUPON_EXPIRED', 'Coupon has expired');
    if (coupon.usedCount >= coupon.maxUses) return reject(400, 'COUPON_LIMIT_REACHED', 'Coupon usage limit reached');
    if (purchaseAmount < coupon.minPurchaseAmount) {
      return reject(400, 'COUPON_MIN_PURCHASE', `Minimum purchase amount is ${coupon.minPurchaseAmount}`);
    }

    if (req.user?._id) {
      const userUsage = coupon.redeemedBy.find((entry) => entry.user?.toString() === req.user._id.toString());
      if (userUsage && userUsage.count >= coupon.maxUsesPerUser) {
        return reject(400, 'COUPON_LIMIT_REACHED', 'You have reached the maximum allowed uses for this coupon');
      }
    }

    res.status(200).json({
      success: true,
      data: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minPurchaseAmount: coupon.minPurchaseAmount,
      },
      discountAmount: Math.min(purchaseAmount + shippingCost, calculateCouponDiscount(coupon, purchaseAmount, shippingCost))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all coupons
// @route   GET /api/coupons
// @access  Private/Admin
exports.getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find();
    res.status(200).json({ success: true, count: coupons.length, data: coupons });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create coupon
// @route   POST /api/coupons
// @access  Private/Admin
exports.createCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.create({ ...req.body, code: String(req.body?.code || '').trim().toUpperCase() });
    res.status(201).json({ success: true, data: coupon });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update coupon
// @route   PUT /api/coupons/:id
// @access  Private/Admin
exports.updateCoupon = async (req, res) => {
  try {
    const update = { ...req.body };
    if (update.code !== undefined) update.code = String(update.code).trim().toUpperCase();
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.status(200).json({ success: true, data: coupon });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete coupon
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
exports.deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle Coupon Status
// @route   PUT /api/coupons/:id/toggle
// @access  Private/Admin
exports.toggleCouponStatus = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    
    coupon.isActive = !coupon.isActive;
    await coupon.save();
    
    res.status(200).json({ success: true, data: coupon });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
