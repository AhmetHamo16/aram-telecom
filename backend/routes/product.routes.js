const express = require('express');
const router = express.Router();
const { 
  getProducts, 
  getProductBySlug, 
  getProductById,
  createProduct, 
  updateProduct, 
  deleteProduct,
  duplicateProduct,
  bulkAction,
  getProductByBarcode,
  getTrash,
  restoreFromTrash
} = require('../controllers/productController');
const { protect, optionalAuth } = require('../middleware/auth.middleware');
const { admin, adminOrCashier } = require('../middleware/admin.middleware');
const upload = require('../middleware/upload.middleware');
const { translateFields } = require('../controllers/translateController');

router.get('/barcode/:code', protect, adminOrCashier, getProductByBarcode);

router.post('/translate', protect, admin, translateFields);

router.route('/bulk')
  .post(protect, admin, bulkAction);

// Trash: must stay above '/:slug' so "trash" is not read as a product slug.
router.get('/trash', protect, admin, getTrash);
router.post('/trash/:id/restore', protect, admin, restoreFromTrash);

router.route('/')
  .get(optionalAuth, getProducts)
  .post(protect, admin, upload.array('images', 10), createProduct);

router.route('/:slug')
  .get(optionalAuth, getProductBySlug);

router.route('/:id/duplicate')
  .post(protect, admin, duplicateProduct);

// using ID for update/delete as typical in Admin panels
router.route('/:id')
  .get(getProductById)
  .put(protect, admin, upload.array('images', 10), updateProduct)
  .delete(protect, admin, deleteProduct);

module.exports = router;
