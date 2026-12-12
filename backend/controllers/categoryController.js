const Category = require('../models/Category');
const Product = require('../models/Product');
const { logActivity } = require('../utils/activity');
const { resolveUploadedFileUrl } = require('../utils/uploadedFile');

const parseCategoryPayload = (body = {}) => {
  const parsed = { ...body };

  Object.keys(parsed).forEach((key) => {
    const match = key.match(/^([^\[]+)\[([^\]]+)\]$/);
    if (!match) return;

    const [, parent, child] = match;
    if (!parsed[parent] || typeof parsed[parent] !== 'object') {
      parsed[parent] = {};
    }

    parsed[parent][child] = parsed[key];
    delete parsed[key];
  });

  // Never accept Mongo operators or internal fields from the request body.
  Object.keys(parsed).forEach((key) => {
    if (key.startsWith('$') || ['_id', '__v', 'createdAt', 'updatedAt'].includes(key)) delete parsed[key];
  });
  delete parsed.image;

  return parsed;
};

const slugify = (value = '') =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public (or Private/Admin if query provides ?all=true)
exports.getCategories = async (req, res) => {
  try {
    const filter = {};
    // Let admin see inactive ones if specifically requested
    if (req.query.all !== 'true') {
      filter.isActive = true;
    }
    // Shop-only categories are for staff screens (admin lists, cashier); the store never sees them.
    const staff = ['admin', 'cashier'].includes(req.user?.role);
    if (!staff || (req.query.all !== 'true' && req.query.pos !== '1')) filter.storeOnly = { $ne: true };
    const categories = await Category.find(filter).sort('orderIndex');
    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single category
// @route   GET /api/categories/:slug
// @access  Public
exports.getCategoryBySlug = async (req, res) => {
  try {
    const staff = ['admin', 'cashier'].includes(req.user?.role);
    const category = await Category.findOne({ slug: req.params.slug, ...(!staff && { storeOnly: { $ne: true } }) });
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
exports.createCategory = async (req, res) => {
  try {
    let categoryData = parseCategoryPayload(req.body);
    if (req.file) {
      categoryData.image = await resolveUploadedFileUrl(req.file, req, { folder: 'aram/categories', resourceType: 'image' });
    }

    categoryData.slug = categoryData.slug || slugify(categoryData?.name?.en);

    if (!categoryData?.name?.en || !categoryData?.name?.ar || !categoryData?.name?.tr) {
      return res.status(400).json({ success: false, message: 'Category names are required in EN, AR, and TR.' });
    }

    if (!categoryData.slug) {
      return res.status(400).json({ success: false, message: 'A valid slug could not be generated for this category.' });
    }

    const category = await Category.create(categoryData);
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
exports.updateCategory = async (req, res) => {
  try {
    let updateData = parseCategoryPayload(req.body);
    if (req.file) {
      updateData.image = await resolveUploadedFileUrl(req.file, req, { folder: 'aram/categories', resourceType: 'image' });
    }

    if (!updateData.slug && updateData?.name?.en) {
      updateData.slug = slugify(updateData.name.en);
    }

    const category = await Category.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
exports.deleteCategory = async (req, res) => {
  try {
    // A category that still has products cannot be deleted: they would be left without one.
    const inUse = await Product.countDocuments({ category: req.params.id });
    if (inUse > 0) {
      return res.status(409).json({ success: false, code: 'CATEGORY_HAS_PRODUCTS', count: inUse, message: `This category still has ${inUse} products.` });
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    logActivity(req, 'CATEGORY_DELETE', category.name?.en || category.slug, { id: String(category._id), slug: category.slug });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reorder categories
// @route   PUT /api/categories/reorder
// @access  Private/Admin
exports.reorderCategories = async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!orderedIds || !Array.isArray(orderedIds)) {
      return res.status(400).json({ success: false, message: 'orderedIds array is required' });
    }

    const operations = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { orderIndex: index }
      }
    }));

    await Category.bulkWrite(operations);
    res.status(200).json({ success: true, message: 'Categories reordered successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle category visibility
// @route   PUT /api/categories/:id/toggle
// @access  Private/Admin
exports.toggleCategoryStatus = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    
    category.isActive = !category.isActive;
    await category.save();
    
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
