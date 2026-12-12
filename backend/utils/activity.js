const AdminActivityLog = require('../models/AdminActivityLog');

// Records who did what in the admin panel. Never fails the request it belongs to.
const logActivity = (req, action, resource, details = '') => {
  if (!req?.user?._id) return Promise.resolve();
  return AdminActivityLog.create({
    admin: req.user._id,
    action,
    resource: String(resource || 'General').slice(0, 300),
    details: (typeof details === 'string' ? details : JSON.stringify(details)).slice(0, 2000),
    ipAddress: String(req.ip || '').slice(0, 100),
  }).catch((error) => console.error('Activity log failed:', error.message));
};

// Short readable product label for the log: "Galaxy S24 Ultra (ARM-SAMSUNG-S24U)".
const productLabel = (p) => {
  const name = p?.name?.en || p?.name?.ar || p?.name?.tr || 'Product';
  return p?.sku ? `${name} (${p.sku})` : name;
};

module.exports = { logActivity, productLabel };
