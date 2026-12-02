const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // block after 100 requests per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes'
  }
});

// Sign-in and password reset: few attempts per IP to stop password guessing.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    code: 'TOO_MANY_ATTEMPTS',
    message: 'Too many attempts, please try again after 15 minutes'
  }
});

// Public write endpoints (checkout, visit counter): enough for real shoppers, not for spam.
const publicWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method === 'GET',
  message: { success: false, code: 'TOO_MANY_ATTEMPTS', message: 'Too many requests, please try again later' }
});

module.exports = apiLimiter;
module.exports.publicWriteLimiter = publicWriteLimiter;
module.exports.loginLimiter = loginLimiter;
