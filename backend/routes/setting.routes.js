const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { protect, optionalAuth } = require('../middleware/auth.middleware');
const { admin } = require('../middleware/admin.middleware');

router.route('/')
  .get(optionalAuth, getSettings) // Storefront gets the public fields, staff get everything
  .put(protect, admin, updateSettings); // Secure write for Admin Panel

module.exports = router;
