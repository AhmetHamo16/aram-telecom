const jwt = require('jsonwebtoken');
const User = require('../models/User');

const bearerToken = (req) => {
  const header = req.headers.authorization;
  return typeof header === 'string' && header.startsWith('Bearer ') ? header.slice(7).trim() : '';
};

// Loads the user behind a token, or null when the token is invalid, the account is blocked,
// or the user signed out of all sessions after the token was issued.
const userFromToken = async (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select('-password');
  if (!user || user.isActive === false) return null;
  if (user.lastLogoutAllDate && decoded.iat && decoded.iat * 1000 < user.lastLogoutAllDate.getTime()) return null;
  return user;
};

const protect = async (req, res, next) => {
  const token = bearerToken(req);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
  }

  try {
    req.user = await userFromToken(token);
  } catch {
    req.user = null;
  }
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session, please login again' });
  }
  next();
};

const optionalAuth = async (req, res, next) => {
  const token = bearerToken(req);
  req.user = null;
  if (token) {
    try {
      req.user = await userFromToken(token);
    } catch {
      req.user = null;
    }
  }
  next();
};

module.exports = { protect, optionalAuth };
