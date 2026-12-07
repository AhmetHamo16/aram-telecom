const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { adminOrCashier } = require('../middleware/admin.middleware');
const upload = require('../middleware/upload.middleware');
const { createProduct, updateProduct } = require('../controllers/productController');
const cashier = require('../controllers/cashierController');

// Everything here is for the shop counter. Products and categories added here are store-only.
router.use(protect, adminOrCashier);

router.post('/products', upload.array('images', 10), cashier.prepareCreate, createProduct);
router.put('/products/:id', upload.array('images', 10), cashier.prepareUpdate, updateProduct);
router.post('/products/:id/stock-out', cashier.stockOut);
router.get('/stock-outs', cashier.getStockOuts);

router.post('/categories', cashier.createCategory);

router.get('/orders', cashier.getOnlineOrders);

router.get('/export/products', cashier.exportProducts);
router.get('/export/sales', cashier.exportSales);
router.get('/export/stock-outs', cashier.exportStockOuts);

module.exports = router;
