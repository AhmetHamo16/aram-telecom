const express = require('express');
const router = express.Router();
const { 
  createOrder, 
  getMyOrders, 
  getOrders, 
  updateOrderStatus, 
  cancelOrder,
  updateOrderToPaid,
  getAdminStats,
  getPosSummary,
  getOrderAlerts,
  getCurrentPosShift,
  openPosShift,
  closePosShift,
  getPosShifts,
  getPosSales,
  voidPosOrder,
  resetDemoData,
  markOrderPreparing,
  exportOrdersCSV,
  getOrderById,
  getPublicOrderStatus,
  createPosOrder
} = require('../controllers/orderController');
const { protect, optionalAuth } = require('../middleware/auth.middleware');
const { admin, adminOrCashier } = require('../middleware/admin.middleware');

const { publicWriteLimiter } = require('../middleware/rateLimit.middleware');

router.route('/')
  .post(publicWriteLimiter, optionalAuth, createOrder)
  .get(protect, admin, getOrders);

router.route('/myorders')
  .get(protect, getMyOrders);

router.route('/stats')
  .get(protect, admin, getAdminStats);

router.route('/pos/summary')
  .get(protect, adminOrCashier, getPosSummary);

router.route('/alerts')
  .get(protect, adminOrCashier, getOrderAlerts);

router.route('/:id/prepare')
  .put(protect, adminOrCashier, markOrderPreparing);

router.route('/pos/shift/current')
  .get(protect, adminOrCashier, getCurrentPosShift);

router.route('/pos/shift/open')
  .post(protect, adminOrCashier, openPosShift);

router.route('/pos/shift/close')
  .post(protect, adminOrCashier, closePosShift);

router.route('/pos/sales')
  .get(protect, admin, getPosSales);

router.route('/pos/shifts')
  .get(protect, admin, getPosShifts);

router.route('/:id/void-pos')
  .put(protect, adminOrCashier, voidPosOrder);

router.route('/pos')
  .post(protect, adminOrCashier, createPosOrder);

router.route('/reset-demo')
  .post(protect, adminOrCashier, resetDemoData);

router.route('/export')
  .get(protect, admin, exportOrdersCSV);

router.route('/public/:id')
  .get(getPublicOrderStatus);

router.route('/:id')
  .get(protect, getOrderById);


router.route('/:id/status')
  .put(protect, adminOrCashier, updateOrderStatus);

router.route('/:id/cancel')
  .put(protect, cancelOrder);

router.route('/:id/pay')
  .put(protect, admin, updateOrderToPaid);

module.exports = router;
