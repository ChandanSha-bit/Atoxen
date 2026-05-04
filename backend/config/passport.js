const passport       = require('passport');
const jwt            = require('jsonwebtoken');
const User           = require('../models/User');
const { isDBConnected } = require('./db');

const JWT_SECRET  = process.env.JWT_SECRET  || 'atoxen_dev_secret';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

function signToken(user) {
  return jwt.sign(
    { id: user._id || user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
}

/**
 * Register Google strategy only if credentials are configured.
 * This prevents a crash when GOOGLE_CLIENT_ID is not set.
 */
function initGoogleStrategy() {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    console.log('[OAuth] Google credentials not configured — Google sign-in disabled.');
    return false;
  }

  const GoogleStrategy = require('passport-google-oauth20').Strategy;

  passport.use(
    new GoogleStrategy(
      {
        clientID:     process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL:  process.env.GOOGLE_CALLBACK_URL ||
                      'http://localhost:5000/api/auth/google/callback',
        scope: ['profile', 'email'],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email    = profile.emails?.[0]?.value;
          const fullName = profile.displayName || 'Google User';

          if (!email) return done(new Error('No email from Google'), null);

          if (!isDBConnected()) {
            const demoUser = {
              _id: profile.id, id: profile.id,
              fullName, email, role: 'user', organization: '', isVerified: true,
            };
            return done(null, demoUser);
          }

          let user = await User.findOne({ email: email.toLowerCase() });

          if (!user) {
            user = await User.create({
              fullName,
              email:        email.toLowerCase(),
              passwordHash: `google_oauth_${profile.id}`,
              isVerified:   true,
              role:         'user',
            });
            console.log(`[OAuth] New user via Google: ${email}`);
          } else {
            if (!user.isVerified) { user.isVerified = true; await user.save(); }
            console.log(`[OAuth] Existing user via Google: ${email}`);
          }

          return done(null, user);
        } catch (err) {
          return done(err, null);
        }
      }
    )
  );

  passport.serializeUser((user, done) => done(null, user._id || user.id));
  passport.deserializeUser(async (id, done) => {
    try {
      if (!isDBConnected()) return done(null, { id });
      const user = await User.findById(id);
      done(null, user);
    } catch (err) { done(err, null); }
  });

  console.log('[OAuth] Google strategy registered.');
  return true;
}

module.exports = { passport, signToken, initGoogleStrategy };
