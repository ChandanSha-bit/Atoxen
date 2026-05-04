const express  = require('express');
const router   = express.Router();
const { passport, signToken } = require('../config/passport');

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

function isGoogleConfigured() {
  return !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/**
 * GET /api/auth/google
 * Redirects user to Google consent screen
 */
router.get('/google', (req, res, next) => {
  if (!isGoogleConfigured()) {
    return res.status(503).json({
      success: false,
      error: 'Google sign-in is not configured. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to your .env file.',
    });
  }
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })(req, res, next);
});

/**
 * GET /api/auth/google/callback
 * Google redirects here after user consents
 */
router.get('/google/callback', (req, res, next) => {
  if (!isGoogleConfigured()) {
    return res.redirect(`${FRONTEND_URL}/login?error=google_not_configured`);
  }

  passport.authenticate('google', {
    session: false,
    failureRedirect: `${FRONTEND_URL}/login?error=google_failed`,
  })(req, res, (err) => {
    if (err) return res.redirect(`${FRONTEND_URL}/login?error=google_failed`);

    try {
      const user  = req.user;
      const token = signToken(user);

      const userPayload = {
        id:           user._id || user.id,
        fullName:     user.fullName,
        email:        user.email,
        role:         user.role || 'user',
        organization: user.organization || '',
        isVerified:   true,
      };

      const params = new URLSearchParams({
        token,
        user: JSON.stringify(userPayload),
      });

      res.redirect(`${FRONTEND_URL}/auth/callback?${params.toString()}`);
    } catch (err) {
      console.error('[OAuth] Callback error:', err.message);
      res.redirect(`${FRONTEND_URL}/login?error=oauth_error`);
    }
  });
});

module.exports = router;
