const User = require('../models/User');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const safeUser = user.toObject();
    safeUser.addresses = (safeUser.addresses || []).map((address) => ({
      ...address,
      postalCode: address.postalCode || address.zipCode || ''
    }));
    res.status(200).json({ success: true, data: safeUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const text = (value) => (typeof value === 'string' ? value.trim() : '');
    user.name = text(req.body.name) || user.name;
    user.email = text(req.body.email).toLowerCase() || user.email;
    user.phone = text(req.body.phone) || user.phone;

    const updatedUser = await user.save();
    res.status(200).json({ 
      success: true, 
      data: { _id: updatedUser._id, name: updatedUser.name, email: updatedUser.email, phone: updatedUser.phone } 
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Change password
// @route   PUT /api/users/profile/password
// @access  Private
exports.changePassword = async (req, res) => {
  try {
    if (typeof req.body.newPassword !== 'string' || req.body.newPassword.length < 10) {
      return res.status(400).json({ success: false, code: 'PASSWORD_TOO_SHORT', message: 'Password must be at least 10 characters long.' });
    }
    const user = await User.findById(req.user._id);
    if (!user || !(await user.matchPassword(req.body.currentPassword))) {
      return res.status(401).json({ success: false, code: 'PASSWORD_INCORRECT', message: 'Current password is incorrect' });
    }
    user.password = req.body.newPassword;
    await user.save();
    res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Manage addresses
// @route   PUT /api/users/profile/addresses
// @access  Private
exports.manageAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = (req.body.addresses || []).map((address) => ({
      ...address,
      zipCode: address.zipCode || address.postalCode || ''
    }));
    await user.save();
    res.status(200).json({
      success: true,
      data: user.addresses.map((address) => ({
        ...address.toObject(),
        postalCode: address.postalCode || address.zipCode || ''
      }))
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Toggle Wishlist
// @route   PUT /api/users/profile/wishlist/:productId
// @access  Private
exports.toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const productId = req.params.productId;

    const index = user.wishlist.indexOf(productId);
    if (index > -1) {
      user.wishlist.splice(index, 1); // remove
    } else {
      user.wishlist.push(productId); // add
    }

    await user.save();
    res.status(200).json({ success: true, data: user.wishlist });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user role
// @route   PUT /api/users/:id/role
// @access  Private/Admin
exports.updateUserRole = async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ success: false, code: 'SELF_CHANGE', message: 'You cannot change your own role.' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    user.role = req.body.role;
    await user.save();
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateUserStatus = async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ success: false, code: 'SELF_CHANGE', message: 'You cannot block your own account.' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    user.isActive = req.body.isActive === true || req.body.isActive === 'true';
    await user.save();
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Admin Edit User Details
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.adminUpdateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    if (typeof req.body.name === 'string' && req.body.name.trim()) user.name = req.body.name.trim();
    if (typeof req.body.email === 'string' && req.body.email.trim()) user.email = req.body.email.trim().toLowerCase();
    if (typeof req.body.phone === 'string') user.phone = req.body.phone.trim();
    
    await user.save();
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Admin Delete User
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.adminDeleteUser = async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ success: false, code: 'SELF_CHANGE', message: 'You cannot delete your own account.' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
