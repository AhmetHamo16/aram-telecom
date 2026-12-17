const Product = require('../models/Product');
const { safeDestroy } = require('../config/cloudinary');
const mongoose = require('mongoose');
const { resolveUploadedFileUrl } = require('../utils/uploadedFile');
const { logActivity, productLabel } = require('../utils/activity');
const productTrash = require('../services/productTrash');

// Cloudinary public_id (with its folder) from a delivery URL such as
// https://res.cloudinary.com/<cloud>/image/upload/v123/aram/products/abc.jpg -> aram/products/abc
const extractPublicId = (url) => {
  const match = String(url || '').match(/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/(?:[^/]*,[^/]*\/)*(?:v\d+\/)?(.+?)(?:\.[a-z0-9]+)?$/i);
  return match ? decodeURIComponent(match[1]) : null;
};

// Deletes images from Cloudinary only when no product (including duplicates and products in
// the trash) still uses them.
const destroyUnusedImages = async (urls) => {
  for (const url of new Set(urls)) {
    const publicId = extractPublicId(url);
    if (!publicId) continue;
    if (await productTrash.imageInUse(url)) continue;
    await safeDestroy(publicId);
  }
};

const imageUrl = (img) => (typeof img === 'string' ? img : img?.url);

const cleanColor = (value) => (typeof value === 'string' ? value.trim().slice(0, 60) : '');

// Colours for newly uploaded files, in upload order (sent by the admin form as JSON).
const newImageColors = (body) => {
  let raw = body?.newImageColors;
  if (typeof raw === 'string') { try { raw = JSON.parse(raw); } catch { raw = []; } }
  return Array.isArray(raw) ? raw.map(cleanColor) : [];
};

// Only keep well-formed image entries sent by the admin form.
const cleanImageList = (list) => (Array.isArray(list) ? list : [])
  .map((img) => (typeof img === 'string' ? { url: img } : img))
  .filter((img) => img && typeof img.url === 'string' && /^(https?:\/\/|\/)/i.test(img.url))
  .map((img) => ({ url: img.url, altText: typeof img.altText === 'string' ? img.altText : undefined, isMain: Boolean(img.isMain), sortOrder: Number(img.sortOrder) || 0, color: cleanColor(img.color) }));

// Mongo update operators must never come from a request body.
const stripOperators = (data) => {
  Object.keys(data).forEach((key) => { if (key.startsWith('$') || key.includes('.')) delete data[key]; });
  ['_id', '__v', 'createdAt', 'updatedAt', 'existingImages', 'replaceImages', 'clearImages', 'newImageColors'].forEach((key) => delete data[key]);
  return data;
};

// Helper to safely parse JSON from FormData
const parseJSONFields = (body) => {
  const parsed = { ...body };
  const jsonFields = ['name', 'description', 'specs', 'seo', 'availableColors', 'availableSizes', 'variants', 'tags', 'badges'];
  
  jsonFields.forEach(field => {
    if (parsed[field] && typeof parsed[field] === 'string') {
      try {
        parsed[field] = JSON.parse(parsed[field]);
      } catch (e) {
        // Leave as string if it fails (e.g., standard form submit instead of FormData stringify)
      }
    }
  });

  // Handle bracket notation parsing e.g., name[en]="Bag" -> name: { en: "Bag" }
  Object.keys(parsed).forEach(key => {
    const match = key.match(/^([^\[]+)\[([^\]]+)\]$/);
    if (match) {
      const parent = match[1];
      const child = match[2];
      if (!parsed[parent] || typeof parsed[parent] !== 'object') {
        parsed[parent] = {};
      }
      parsed[parent][child] = parsed[key];
      delete parsed[key]; // Clean up raw bracket key
    }
  });

  return parsed;
};

const normalizeStockData = (payload) => {
  const normalized = { ...payload };
  const shouldRecalculateStock =
    normalized.stock !== undefined ||
    normalized.variants !== undefined ||
    normalized.stockControl !== undefined;

  if (normalized.stock !== undefined && normalized.stock !== '') {
    normalized.stock = Math.max(0, Number(normalized.stock));
  }

  if (normalized.price !== undefined && normalized.price !== '') {
    normalized.price = Number(normalized.price);
  }

  // An empty sale price from the form means "no discount", so it clears the stored one.
  if (normalized.salePrice !== undefined) {
    const sale = Number(normalized.salePrice);
    normalized.salePrice = normalized.salePrice === '' || normalized.salePrice === null || !(sale > 0) ? null : sale;
  }

  if (normalized.costPrice !== undefined && normalized.costPrice !== '') {
    normalized.costPrice = Math.max(0, Number(normalized.costPrice));
  }

  if (Array.isArray(normalized.variants)) {
    normalized.variants = normalized.variants.map((variant) => ({
      ...variant,
      stock: Math.max(0, Number(variant.stock || 0)),
      salePrice: variant.salePrice === undefined || variant.salePrice === '' ? undefined : Number(variant.salePrice)
    }));
  }

  // Keep the top-level filter fields in sync with the specs sent by the admin form.
  if (normalized.specs && typeof normalized.specs === 'object') {
    const specBrand = String(normalized.specs.brand || '').trim();
    if (specBrand) normalized.brand = specBrand;
    if (Product.CONDITIONS.includes(normalized.specs.condition)) normalized.condition = normalized.specs.condition;
    if (normalized.specs.batteryHealth === '' || normalized.specs.batteryHealth == null) delete normalized.specs.batteryHealth;
    else normalized.specs.batteryHealth = Math.min(100, Math.max(0, Number(normalized.specs.batteryHealth)));
  }

  if (shouldRecalculateStock) {
    const totalStock = normalized.variants?.length
      ? normalized.variants.reduce((total, variant) => total + (Number(variant.stock) || 0), 0)
      : Math.max(0, Number(normalized.stock || 0));

    normalized.stockControl = {
      ...(normalized.stockControl || {}),
      totalStock,
      lowStockAlert: totalStock > 0 && totalStock <= 2
    };
  }

  return normalized;
};

const sanitizeSku = (value) => String(value || '')
  .trim()
  .replace(/\s+/g, '-')
  .replace(/[^a-zA-Z0-9_-]+/g, '')
  .toUpperCase();

const buildSkuCandidate = (baseSku, suffix) => {
  const safeBase = sanitizeSku(baseSku) || 'SKU';
  return suffix ? `${safeBase}-${suffix}` : safeBase;
};

const ensureUniqueSku = async (baseSku, excludeId = null) => {
  const safeBase = buildSkuCandidate(baseSku);
  const baseQuery = excludeId ? { _id: { $ne: excludeId } } : {};

  const existingBase = await Product.findOne({ ...baseQuery, sku: safeBase }).select('_id');
  if (!existingBase) {
    return safeBase;
  }

  let candidate = '';
  do {
    const suffix = `${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
    candidate = buildSkuCandidate(safeBase, suffix);
  } while (await Product.findOne({ ...baseQuery, sku: candidate }).select('_id'));

  return candidate;
};

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Cost price and stock history are internal; only staff may see them.
const toPublicProduct = (product, user) => {
  const data = typeof product.toObject === 'function' ? product.toObject() : { ...product };
  if (['admin', 'cashier'].includes(user?.role)) return data;
  delete data.costPrice;
  if (data.stockControl) data.stockControl = { totalStock: data.stockControl.totalStock };
  return data;
};

// @desc    Get all products (with DB filtering)
// @route   GET /api/products
// @access  Public
// Store-only products are listed for the POS (admin or cashier) and the admin product list only.
const seesStoreOnly = (req) => ['admin', 'cashier'].includes(req.user?.role) && (req.query.pos === '1' || req.query.includeInactive === 'true' || req.query.all === 'true');

exports.getProducts = async (req, res) => {
  try {
    const query = {};
    if (!seesStoreOnly(req)) query.storeOnly = { $ne: true };
    const isAdminRequest = req.user?.role === 'admin';
    const includeInactive = req.query.includeInactive === 'true' || req.query.all === 'true';

    if (!isAdminRequest || !includeInactive) {
      query.isActive = true;
    }
    
    // Multi-language full-text search support
    if (req.query.search) {
      const searchRegex = new RegExp(escapeRegex(String(req.query.search).slice(0, 100)), 'i');
      query.$or = [
        { 'name.en': searchRegex },
        { 'name.ar': searchRegex },
        { 'name.tr': searchRegex },
        { 'description.en': searchRegex },
        { 'description.ar': searchRegex },
        { 'description.tr': searchRegex },
        { sku: searchRegex },
        { 'specs.barcode': searchRegex },
        { 'variants.sku': searchRegex },
        { 'variants.barcode': searchRegex }
      ];
    }
    
    if (req.query.category) {
      query.category = req.query.category;
    }
    
    let limit = 0;
    if (typeof req.query.compatiblePhone === 'string') {
      if (!/^[a-f0-9]{24}$/i.test(req.query.compatiblePhone)) return res.status(400).json({ message: 'Invalid phone ID' });
      query['specs.compatiblePhones'] = req.query.compatiblePhone;
    }
    if (req.query.limit) {
      limit = parseInt(req.query.limit, 10);
    }

    const products = await Product.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('category', 'name slug');
        
    if (req.query.catalog === '1') {
      const sales = products.length ? await require('../models/Order').aggregate([
        { $match: { status: 'delivered', 'payment.status': { $ne: 'refunded' } } },
        { $unwind: '$items' },
        { $match: { 'items.product': { $in: products.map(p => p._id) } } },
        { $group: { _id: '$items.product', units: { $sum: '$items.quantity' } } },
      ]) : [];
      const units = new Map(sales.map(s => [String(s._id), s.units]));
      return res.json({ success: true, data: products.map(p => {
        const { costPrice, stockControl, ...item } = p.toObject();
        return { ...item, stockControl: { totalStock: stockControl?.totalStock }, unitsSold: units.get(String(p._id)) || 0 };
      }) });
    }
    const data = products.map((product) => toPublicProduct(product, req.user));
    res.status(200).json({ success: true, count: data.length, data, products: data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product by slug
// @route   GET /api/products/:slug
// @access  Public
exports.getProductBySlug = async (req, res) => {
  try {
    const conditions = req.user?.role === 'admin' ? {} : { isActive: true, storeOnly: { $ne: true } };
    let product = await Product.findOne({ slug: req.params.slug, ...conditions }).populate('category', 'name slug');
    if (!product && mongoose.Types.ObjectId.isValid(req.params.slug)) {
      product = await Product.findOne({ _id: req.params.slug, ...conditions }).populate('category', 'name slug');
    }
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, data: toPublicProduct(product, req.user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user?.role !== 'admin') {
      query.isActive = true;
      query.storeOnly = { $ne: true };
    }
    const product = await Product.findOne(query).populate('category', 'name slug');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, data: toPublicProduct(product, req.user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
// Barcodes: letters, digits and dashes only (what Code 39 labels and box EAN/UPC codes use).
const BARCODE_PATTERN = /^[A-Z0-9-]{4,32}$/;
const normalizeBarcode = (value) => String(value ?? '').trim().replace(/\s+/g, '').toUpperCase();

// Normalises every barcode in the payload and checks that each one is valid and not used
// by another product (or twice in this one). Returns an error code, or null when all is fine.
const prepareBarcodes = async (payload, productId) => {
  const codes = [];
  if (payload.specs && typeof payload.specs === 'object' && 'barcode' in payload.specs) {
    payload.specs.barcode = normalizeBarcode(payload.specs.barcode);
    if (payload.specs.barcode) codes.push(payload.specs.barcode);
  }
  if (Array.isArray(payload.variants)) {
    payload.variants.forEach((variant) => {
      const code = normalizeBarcode(variant.barcode);
      if (code) { variant.barcode = code; codes.push(code); } else delete variant.barcode;
    });
  }
  if (!codes.length) return null;
  if (codes.some((code) => !BARCODE_PATTERN.test(code))) return 'INVALID_BARCODE';
  if (new Set(codes).size !== codes.length) return 'BARCODE_TAKEN';
  const filter = { $or: [{ 'specs.barcode': { $in: codes } }, { 'variants.barcode': { $in: codes } }] };
  if (productId) filter._id = { $ne: productId };
  return (await Product.exists(filter)) ? 'BARCODE_TAKEN' : null;
};

const BARCODE_MESSAGES = {
  INVALID_BARCODE: 'Barcodes may only contain letters, digits and dashes (4-32 characters).',
  BARCODE_TAKEN: 'This barcode is already used by another product or option.',
};
const sendBarcodeError = (res, code) => res.status(400).json({ success: false, code, message: BARCODE_MESSAGES[code] });

// @desc    Find the product (and option) for a scanned barcode or SKU
// @route   GET /api/products/barcode/:code
// @access  Private/Admin or Cashier
exports.getProductByBarcode = async (req, res) => {
  try {
    const code = normalizeBarcode(req.params.code);
    if (!BARCODE_PATTERN.test(code)) return sendBarcodeError(res, 'INVALID_BARCODE');
    const product = await Product.findOne({
      isActive: true,
      $or: [{ 'specs.barcode': code }, { 'variants.barcode': code }, { sku: code }, { 'variants.sku': code }],
    });
    if (!product) return res.status(404).json({ success: false, code: 'BARCODE_NOT_FOUND', message: 'No product matches this barcode.' });
    const variant = product.variants.find((item) => item.barcode === code || String(item.sku).toUpperCase() === code);
    res.json({ success: true, data: { product, variantId: variant?._id || null } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    let productData = parseJSONFields(req.body);
    const barcodeError = await prepareBarcodes(productData);
    if (barcodeError) return sendBarcodeError(res, barcodeError);

    productData.sku = await ensureUniqueSku(productData.sku);

    // Ensure slug uniqueness
    if (productData.slug) {
      const existingProduct = await Product.findOne({ slug: productData.slug });
      if (existingProduct) {
        productData.slug = `${productData.slug}-${Date.now()}`;
      }
    }
    
    // Process Images
    stripOperators(productData);
    let existingImages = [];
    if (req.body.existingImages) {
      let raw = req.body.existingImages;
      if (typeof raw === 'string') { try { raw = JSON.parse(raw); } catch { raw = []; } }
      existingImages = cleanImageList(raw);
    }
    let uploadedImages = [];
    const uploadColors = newImageColors(req.body);
    if (req.files && req.files.length > 0) {
      uploadedImages = await Promise.all(req.files.map(async (file, index) => ({
        url: await resolveUploadedFileUrl(file, req, { folder: 'aram/products', resourceType: 'image' }),
        altText: productData.name?.en || 'Product Image',
        isMain: index === 0 && existingImages.length === 0, // First uploaded is main if no existing
        sortOrder: existingImages.length + index,
        color: uploadColors[index] || ''
      })));
    }
    
    productData.images = [...existingImages, ...uploadedImages];
    productData = normalizeStockData(productData);
    const product = await Product.create(productData);
    logActivity(req, 'PRODUCT_CREATE', productLabel(product), { id: String(product._id) });
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res) => {
  try {
    let updateData = parseJSONFields(req.body);
    const barcodeError = await prepareBarcodes(updateData, req.params.id);
    if (barcodeError) return sendBarcodeError(res, barcodeError);

    if (updateData.sku) {
      updateData.sku = await ensureUniqueSku(updateData.sku, req.params.id);
    }

    // Ensure slug uniqueness
    if (updateData.slug) {
      const existingProduct = await Product.findOne({ slug: updateData.slug, _id: { $ne: req.params.id } });
      if (existingProduct) {
        updateData.slug = `${updateData.slug}-${Date.now()}`;
      }
    }
    
    const oldProduct = await Product.findById(req.params.id).select('images');
    if (!oldProduct) return res.status(404).json({ success: false, message: 'Product not found' });

    // Images change only when the request really carries an image list. A partial update
    // (for example toggling isActive from the product list) must never touch them.
    const hasFiles = Array.isArray(req.files) && req.files.length > 0;
    const sendsList = req.body.existingImages !== undefined;
    const clears = req.body.clearImages === 'true' || req.body.replaceImages === 'true';
    const changesImages = hasFiles || sendsList || clears;

    let existingImages = [];
    if (sendsList && !clears) {
      let raw = req.body.existingImages;
      if (typeof raw === 'string') { try { raw = JSON.parse(raw); } catch { raw = []; } }
      existingImages = cleanImageList(raw);
    }

    stripOperators(updateData);
    delete updateData.images;

    if (changesImages) {
      const addedImages = hasFiles ? await Promise.all(req.files.map(async (file, index) => ({
        url: await resolveUploadedFileUrl(file, req, { folder: 'aram/products', resourceType: 'image' }),
        altText: updateData.name?.en || 'Product Image',
        isMain: index === 0,
        sortOrder: index,
        color: newImageColors(req.body)[index] || ''
      }))) : [];
      const kept = existingImages.map((image, index) => ({ ...image, isMain: hasFiles ? false : index === 0, sortOrder: addedImages.length + index }));
      updateData.images = [...addedImages, ...kept];
    }

    updateData = normalizeStockData(updateData);

    const product = await Product.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // Remove replaced images from storage only after the product was saved.
    if (changesImages) {
      const keptUrls = new Set(product.images.map((img) => img.url));
      destroyUnusedImages(oldProduct.images.map(imageUrl).filter((url) => url && !keptUrls.has(url)))
        .catch((error) => console.error('Image cleanup failed:', error.message));
    }
    logActivity(req, 'PRODUCT_UPDATE', productLabel(product), { id: String(product._id), fields: Object.keys(updateData || {}).slice(0, 30) });
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res) => {
  try {
    // Moved to the trash, not erased: images stay until the trash entry is purged.
    const [product] = await productTrash.trashProducts(req.params.id, req.user?._id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    logActivity(req, 'PRODUCT_DELETE', productLabel(product), { id: String(product._id), trash: true });
    res.status(200).json({ success: true, data: {}, trashed: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Duplicate product
// @route   POST /api/products/:id/duplicate
// @access  Private/Admin
exports.duplicateProduct = async (req, res) => {
  try {
    const original = await Product.findById(req.params.id).lean();
    if (!original) return res.status(404).json({ success: false, message: 'Product not found' });

    delete original._id;
    delete original.createdAt;
    delete original.updatedAt;
    delete original.__v;

    // Mutate to ensure uniqueness
    const copySuffix = Date.now().toString().slice(-4);
    original.sku = `${original.sku}-COPY-${copySuffix}`;
    original.slug = `${original.slug}-copy-${copySuffix}`;
    
    if (original.specs) delete original.specs.barcode;
    if (original.variants && original.variants.length > 0) {
      original.variants.forEach(v => {
        delete v._id;
        v.sku = `${v.sku}-COPY-${copySuffix}`;
        v.stock = 0;
        delete v.barcode;
      });
    }

    // A copy is a draft: hidden from the store, no stock of its own, and marked in its name
    // so the admin can tell it apart in the list until they edit it.
    original.isActive = false;
    original.isFeatured = false;
    original.rating = 0;
    original.reviewCount = 0;
    original.stock = 0;
    original.stockControl = { totalStock: 0, lowStockAlert: false, stockHistory: [] };
    const mark = { ar: ' (نسخة)', en: ' (copy)', tr: ' (kopya)' };
    for (const lang of Object.keys(mark)) {
      if (original.name?.[lang]) original.name[lang] = `${original.name[lang]}${mark[lang]}`;
    }
    
    // Create new copy
    const copy = await Product.create(original);
    res.status(201).json({ success: true, data: copy });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bulk Action
// @route   POST /api/products/bulk
// @access  Private/Admin
exports.bulkAction = async (req, res) => {
  try {
    const { action, productIds, data } = req.body;
    
    if (!productIds || !productIds.length) {
      return res.status(400).json({ success: false, message: 'No products selected' });
    }

    let result;
    switch(action) {
      case 'DELETE': {
        const trashed = await productTrash.trashProducts(productIds, req.user?._id);
        result = { deletedCount: trashed.length, trashed: true };
        logActivity(req, 'PRODUCT_BULK_DELETE', `${trashed.length} products`, trashed.map(productLabel).join(', '));
        break;
      }
      case 'UPDATE_CATEGORY':
        result = await Product.updateMany({ _id: { $in: productIds } }, { category: data.categoryId });
        break;
      case 'MARK_FEATURED':
        result = await Product.updateMany({ _id: { $in: productIds } }, { isFeatured: data.isFeatured });
        break;
      case 'ENABLE_DISABLE':
        result = await Product.updateMany({ _id: { $in: productIds } }, { isActive: data.isActive });
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid bulk action' });
    }
    if (action !== 'DELETE') logActivity(req, `PRODUCT_BULK_${action}`, `${productIds.length} products`, { productIds: productIds.slice(0, 50), data });

    res.status(200).json({ success: true, message: `Successfully executed ${action}`, result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Products in the trash (restorable for productTrash.TRASH_DAYS days)
// @route   GET /api/products/trash
// @access  Private/Admin
exports.getTrash = async (req, res) => {
  try {
    const data = await productTrash.listTrash();
    res.status(200).json({ success: true, count: data.length, days: productTrash.TRASH_DAYS, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Restore a product from the trash
// @route   POST /api/products/trash/:id/restore
// @access  Private/Admin
exports.restoreFromTrash = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
    const product = await productTrash.restoreProduct(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Not in the trash' });
    logActivity(req, 'PRODUCT_RESTORE', productLabel(product), { id: String(product._id) });
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.extractPublicId = extractPublicId;
