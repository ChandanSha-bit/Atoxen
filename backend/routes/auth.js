const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');
const {
  register, login, getMe,
  verifyEmail, forgotPassword, resetPassword,
} = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const validate        = require('../middleware/validate');

// ── Validation chains ──
const registerRules = [
  body('fullName').trim().notEmpty().withMessage('Full name is required.')
    .isLength({ max: 100 }).withMessage('Full name must be under 100 characters.'),
  body('email').trim().isEmail().withMessage('A valid email address is required.')
    .normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('organization').optional().trim().isLength({ max: 200 }),
];

const loginRules = [
  body('email').trim().isEmail().withMessage('A valid email address is required.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

const forgotRules = [
  body('email').trim().isEmail().withMessage('A valid email address is required.').normalizeEmail(),
];

const resetRules = [
  body('token').notEmpty().withMessage('Reset token is required.'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
];

// ── Routes ──
router.post('/register',       authLimiter, registerRules, validate, register);
router.post('/login',          authLimiter, loginRules,    validate, login);
router.get('/me',              requireAuth, getMe);
router.get('/verify-email/:token',          verifyEmail);
router.post('/forgot-password', authLimiter, forgotRules,  validate, forgotPassword);
router.post('/reset-password',  authLimiter, resetRules,   validate, resetPassword);

module.exports = router;
