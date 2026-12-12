const User = require('../models/User');
const AdminActivityLog = require('../models/AdminActivityLog');

// @desc    Change Admin Password
// @route   PUT /api/security/change-password
// @access  Private/Admin
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Explicitly grab the user including the password field
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (typeof newPassword !== 'string' || newPassword.length < 10) {
      return res.status(400).json({ success: false, code: 'PASSWORD_TOO_SHORT', message: 'Password must be at least 10 characters long.' });
    }
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, code: 'PASSWORD_INCORRECT', message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Admin Activity Log
// @route   GET /api/security/activity-logs
// @access  Private/Admin
exports.getActivityLogs = async (req, res) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 500);
    const logs = await AdminActivityLog.find()
      .populate('admin', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit);

    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Logout All Sessions
// @route   POST /api/security/logout-all
// @access  Private/Admin
exports.logoutAllSessions = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Setting this date ensures any old JWT matching an earlier issued-at timestamp is rejected globally
    user.lastLogoutAllDate = new Date();
    await user.save();

    res.status(200).json({ success: true, message: 'All active sessions globally terminated.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
