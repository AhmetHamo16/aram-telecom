const Setting = require('../models/Setting');

// @desc    Get Global Settings
// @route   GET /api/settings
// @access  Public
exports.getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne().select('-iban -accountHolder -paymentMethods');
    if (!settings) {
      // Auto-initialize Default settings instance if none exists
      settings = await Setting.create({});
    }
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Global Settings
// @route   PUT /api/settings
// @access  Private/Admin
exports.updateSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    
    if (!settings) {
      settings = await Setting.create(req.body);
    } else {
      // Overwrite properties
      const updates = { ...req.body };
      Object.keys(updates).forEach((key) => { if (key.startsWith('$') || ['_id', '__v', 'createdAt', 'updatedAt'].includes(key)) delete updates[key]; });
      Object.assign(settings, updates);
      await settings.save();
    }
    
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
