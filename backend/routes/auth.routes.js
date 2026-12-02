const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  logout, 
  refreshToken, 
  forgotPassword, 
  resetPassword, 
  verifyEmail 
} = require('../controllers/authController');

const { loginLimiter } = require('../middleware/rateLimit.middleware');

router.post('/register', register);
router.post('/login', loginLimiter, login);
router.post('/logout', logout);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', loginLimiter, forgotPassword);
router.put('/reset-password/:token', loginLimiter, resetPassword);
router.get('/verify-email/:token', verifyEmail);

module.exports = router;
