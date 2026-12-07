const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const StockMovement = require('../models/StockMovement');

const isCashier = (req) => req.user?.role === 'cashier';
const productName = (p) => p?.name?.ar || p?.name?.tr || p?.name?.en || p?.sku || '';

// Fields the cashier form may never set: everything it adds stays in the shop only.
const SHOP_ONLY_BLOCKED = ['isFeatured', 'badges', 'seo', 'publishDate', 'createdBy', 'createdByRole', 'isDemo', 'rating', 'reviewCount', 'stockControl'];

const forceShopOnly = (req) => {
  SHOP_ONLY_BLOCKED.forEach((key) => delete req.body[key]);
  if (isCashier(req)) delete req.body.costPrice;
  req.body.storeOnly = true;
  req.body.isPublished = true;
};

// @desc  Cashier adds a product. It is always store-only.
exports.prepareCreate = (req, res, next) => {
  forceShopOnly(req);
  req.body.isActive = true;
  req.body.createdBy = String(req.user._id);
  req.body.createdByRole = req.user.role;
  const base = String(req.body['name[en]'] || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50);
  req.body.slug = `${base || 'shop-item'}-${Date.now().toString(36)}`;
  next();
};

// @desc  Cashier edits a product. Only shop-only products may be edited from the cashier.
exports.prepareUpdate = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).select('storeOnly');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    if (!product.storeOnly) {
      return res.status(403).json({ success: false, code: 'ONLINE_PRODUCT', message: 'Online store products are edited from the admin panel only.' });
    }
    forceShopOnly(req);
    delete req.body.slug;
    next();
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc  Add a shop-only category
// @route POST /api/cashier/categories
exports.createCategory = async (req, res) => {
  try {
    const raw = req.body?.name || {};
    const names = typeof raw === 'string' ? { ar: raw, tr: raw, en: raw } : raw;
    const first = [names.ar, names.tr, names.en].map((v) => String(v || '').trim()).find(Boolean);
    if (!first) return res.status(400).json({ success: false, code: 'NAME_REQUIRED', message: 'Category name is required.' });
    const name = {
      ar: String(names.ar || first).trim().slice(0, 60),
      tr: String(names.tr || first).trim().slice(0, 60),
      en: String(names.en || first).trim().slice(0, 60),
    };
    const exists = await Category.findOne({ $or: [{ 'name.ar': name.ar }, { 'name.tr': name.tr }, { 'name.en': name.en }] });
    if (exists) return res.status(409).json({ success: false, code: 'CATEGORY_EXISTS', message: 'A category with this name already exists.', data: exists });

    const base = name.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const slug = `shop-${base || 'items'}-${Date.now().toString(36)}`;
    const category = await Category.create({ name, slug, storeOnly: true, isActive: true, orderIndex: 999 });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc  Take goods out of stock with a reason; logged for the owner.
// @route POST /api/cashier/products/:id/stock-out
exports.stockOut = async (req, res) => {
  try {
    const quantity = Math.floor(Number(req.body.quantity));
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 10000) {
      return res.status(400).json({ success: false, code: 'BAD_QUANTITY', message: 'Quantity must be a whole number above zero.' });
    }
    const reason = StockMovement.REASONS.includes(req.body.reason) ? req.body.reason : 'other';
    const note = String(req.body.note || '').trim().slice(0, 300);
    if (reason === 'other' && !note) {
      return res.status(400).json({ success: false, code: 'NOTE_REQUIRED', message: 'Write what happened to the goods.' });
    }

    const product = await Product.findById(req.params.id).select('name sku variants stock');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    let variant = null;
    if (product.variants?.length) {
      variant = product.variants.id(req.body.variantId);
      if (!variant) return res.status(400).json({ success: false, code: 'VARIANT_REQUIRED', message: 'Choose the colour / option.' });
    }
    const option = variant ? [variant.color, variant.size !== 'Standard' ? variant.size : ''].filter(Boolean).join(' · ') : '';
    const history = { action: 'REMOVE', quantity: -quantity, date: new Date(), note: `${reason}${note ? `: ${note}` : ''}`, by: req.user._id };

    // Same guarded writes as sales: the stock never goes below zero.
    const result = variant
      ? await Product.updateOne(
        { _id: product._id, variants: { $elemMatch: { _id: variant._id, stock: { $gte: quantity } } } },
        { $inc: { 'variants.$.stock': -quantity, 'stockControl.totalStock': -quantity }, $push: { 'stockControl.stockHistory': history } }
      )
      : await Product.updateOne(
        { _id: product._id, stock: { $gte: quantity }, 'variants.0': { $exists: false } },
        { $inc: { stock: -quantity, 'stockControl.totalStock': -quantity }, $push: { 'stockControl.stockHistory': history } }
      );
    if (!result.modifiedCount) {
      return res.status(409).json({ success: false, code: 'NOT_ENOUGH_STOCK', message: 'There is not enough stock for this amount.', available: variant ? variant.stock : product.stock });
    }
    // totalStock of a simple product may lag behind `stock`; never leave it negative.
    await Product.updateOne({ _id: product._id, 'stockControl.totalStock': { $lt: 0 } }, { $set: { 'stockControl.totalStock': 0 } });

    const movement = await StockMovement.create({
      product: product._id, productName: productName(product), variant: variant?._id || null, option,
      quantity, reason, note, user: req.user._id, userName: req.user.name || req.user.email || '', role: req.user.role,
    });
    res.status(201).json({ success: true, data: movement });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc  Stock-out log. The cashier sees the last two days; the owner sees everything.
// @route GET /api/cashier/stock-outs
exports.getStockOuts = async (req, res) => {
  try {
    const limit = Math.min(500, Math.max(1, parseInt(req.query.limit, 10) || 100));
    const filter = {};
    if (isCashier(req)) filter.createdAt = { $gte: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) };
    const rows = await StockMovement.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------- Excel exports (CSV with a BOM so Excel shows Arabic and Turkish correctly) ----------

const csvCell = (value) => {
  let text = value == null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // no formulas from product names
  return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};
const sendCsv = (res, filename, header, rows) => {
  const body = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(`﻿${body}`);
};

// Istanbul is UTC+3 all year.
const IST_OFFSET = 3 * 60 * 60 * 1000;
const dayRange = (value) => {
  const today = new Date(Date.now() + IST_OFFSET).toISOString().slice(0, 10);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) ? value : today;
  const start = new Date(`${day}T00:00:00.000Z`).getTime() - IST_OFFSET;
  return { day, start: new Date(start), end: new Date(start + 24 * 60 * 60 * 1000) };
};
const istTime = (date) => new Date(new Date(date).getTime() + IST_OFFSET).toISOString().slice(11, 16);

// @route GET /api/cashier/export/products
exports.exportProducts = async (req, res) => {
  try {
    const showCost = req.user.role === 'admin';
    const products = await Product.find({}).populate('category', 'name').sort({ 'name.en': 1 }).lean();
    const rows = [];
    products.forEach((p) => {
      const base = p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;
      const common = [productName(p), p.brand || p.specs?.brand || '', p.category?.name?.ar || p.category?.name?.en || '', p.storeOnly ? 'المحل فقط' : 'المتجر والمحل', p.isActive === false ? 'مخفي' : 'فعال'];
      if (p.variants?.length) {
        p.variants.forEach((v) => rows.push([...common, [v.color, v.size !== 'Standard' ? v.size : ''].filter(Boolean).join(' / '), v.sku || p.sku, v.barcode || '', v.stock || 0, v.salePrice || base, ...(showCost ? [p.costPrice || 0] : [])]));
      } else {
        rows.push([...common, '', p.sku, p.specs?.barcode || '', p.stock || 0, base, ...(showCost ? [p.costPrice || 0] : [])]);
      }
    });
    const header = ['المنتج', 'الماركة', 'القسم', 'مكان البيع', 'الحالة', 'اللون / الخيار', 'SKU', 'باركود', 'الكمية', 'سعر البيع', ...(showCost ? ['سعر التكلفة'] : [])];
    const day = new Date(Date.now() + IST_OFFSET).toISOString().slice(0, 10);
    sendCsv(res, `aram-products-${day}.csv`, header, rows);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const PAYMENT = { cash: 'كاش', card: 'بطاقة', mixed: 'كاش + بطاقة', iban: 'تحويل', cod: 'عند الاستلام' };

// @route GET /api/cashier/export/sales?date=YYYY-MM-DD
exports.exportSales = async (req, res) => {
  try {
    const { day, start, end } = dayRange(req.query.date);
    const orders = await Order.find({ createdAt: { $gte: start, $lt: end }, status: { $nin: ['cancelled', 'returned'] } }).sort({ createdAt: 1 }).lean();
    const rows = [];
    let total = 0;
    orders.forEach((o) => {
      const ref = o.invoiceNumber || String(o._id).slice(-8).toUpperCase();
      o.items.forEach((item) => rows.push([
        istTime(o.createdAt), ref, o.salesChannel === 'pos' ? 'المحل' : 'أونلاين', item.name,
        [item.color, item.size !== 'Standard' ? item.size : ''].filter(Boolean).join(' / '), item.quantity, item.price, item.price * item.quantity,
        PAYMENT[o.payment?.method] || o.payment?.method || '',
      ]));
      if (o.discountAmount) rows.push([istTime(o.createdAt), ref, '', 'خصم', '', '', '', -o.discountAmount, '']);
      if (o.shippingCost) rows.push([istTime(o.createdAt), ref, '', 'شحن', '', '', '', o.shippingCost, '']);
      total += o.total || 0;
    });
    rows.push([]);
    rows.push(['', '', '', 'المجموع', '', '', '', total, `${orders.length} فاتورة`]);
    sendCsv(res, `aram-sales-${day}.csv`, ['الوقت', 'رقم الفاتورة', 'القناة', 'المنتج', 'اللون / الخيار', 'الكمية', 'السعر', 'المجموع', 'الدفع'], rows);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/cashier/export/stock-outs
exports.exportStockOuts = async (req, res) => {
  try {
    const filter = isCashier(req) ? { createdAt: { $gte: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) } } : {};
    const rows = await StockMovement.find(filter).sort({ createdAt: -1 }).limit(5000).lean();
    const REASON = { damaged: 'تالف', supplier_return: 'مرتجع للمورد', shop_use: 'استعمال المحل', lost: 'مفقود', gift: 'هدية', other: 'غير ذلك' };
    sendCsv(res, 'aram-stock-out.csv', ['التاريخ', 'المنتج', 'اللون / الخيار', 'الكمية', 'السبب', 'ملاحظة', 'بواسطة'],
      rows.map((m) => [new Date(new Date(m.createdAt).getTime() + IST_OFFSET).toISOString().slice(0, 16).replace('T', ' '), m.productName, m.option, m.quantity, REASON[m.reason] || m.reason, m.note, m.userName]));
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Online orders for the cashier screen (newest first)
// @route GET /api/cashier/orders?status=
exports.getOnlineOrders = async (req, res) => {
  try {
    const filter = { salesChannel: { $ne: 'pos' } };
    const open = ['pending_payment', 'pending', 'confirmed', 'processing', 'out_for_delivery', 'shipped'];
    if (req.query.status === 'open') filter.status = { $in: open };
    else if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(Math.min(200, parseInt(req.query.limit, 10) || 60))
      .select('-requestHash -items.costPrice').lean();
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
