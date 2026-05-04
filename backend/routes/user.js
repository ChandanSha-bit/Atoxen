const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');
const { getProfile, updateProfile, changePassword, updateSettings, getSettings } =
  require('../controllers/userController');
const { requireAuth } = require('../middleware/auth');
const validate        = require('../middleware/validate');

const profileRules = [
  body('fullName').optional().trim().notEmpty().withMessage('Full name cannot be empty.')
    .isLength({ max: 100 }),
  body('organization').optional().trim().isLength({ max: 200 }),
];

const passwordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters.'),
];

const settingsRules = [
  body('language').optional().trim().isLength({ max: 50 }),
  body('aiExplanations').optional().isBoolean(),
  body('openaiKey').optional().trim(),
];

router.get('/profile',  requireAuth, getProfile);
router.put('/profile',  requireAuth, profileRules,  validate, updateProfile);
router.put('/password', requireAuth, passwordRules, validate, changePassword);
router.get('/settings', requireAuth, getSettings);
router.put('/settings', requireAuth, settingsRules, validate, updateSettings);

module.exports = router;
