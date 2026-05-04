const jwt     = require('jsonwebtoken');
const User    = require('../models/User');
const { isDBConnected }          = require('../config/db');
const { generateToken, sendVerificationEmail, sendPasswordResetEmail } =
  require('../services/emailService');

const JWT_SECRET  = process.env.JWT_SECRET  || 'atoxen_dev_secret';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

function signToken(user) {
  return jwt.sign(
    { id: user._id || user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
}

/* ── POST /api/auth/register ── */
async function register(req, res, next) {
  try {
    const { fullName, email, password, organization = '' } = req.body;

    if (!fullName?.trim()) return res.status(400).json({ success: false, error: 'Full name is required.' });
    if (!email?.trim())    return res.status(400).json({ success: false, error: 'Email is required.' });
    if (!password)         return res.status(400).json({ success: false, error: 'Password is required.' });
    if (password.length < 8) return res.status(400).json({ success: false, error: 'Password must be at least 8 characters.' });

    if (!isDBConnected()) {
      const demoUser = { id: 'demo_' + Date.now(), fullName, email, role: 'user', organization };
      return res.status(201).json({
        success: true,
        message: 'Account created (demo mode).',
        token: signToken(demoUser),
        user: demoUser,
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ success: false, error: 'An account with this email already exists.' });

    const verificationToken = generateToken();

    const user = await User.create({
      fullName:          fullName.trim(),
      email:             email.toLowerCase().trim(),
      passwordHash:      password,
      organization:      organization.trim(),
      verificationToken,
    });

    // Send verification email (non-blocking)
    sendVerificationEmail(user, verificationToken).catch(err =>
      console.error('[Auth] Failed to send verification email:', err.message)
    );

    const token = signToken(user);
    res.status(201).json({
      success: true,
      message: 'Account created. Please check your email to verify your account.',
      token,
      user: user.toPublic(),
    });
  } catch (err) { next(err); }
}

/* ── POST /api/auth/login ── */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email?.trim()) return res.status(400).json({ success: false, error: 'Email is required.' });
    if (!password)      return res.status(400).json({ success: false, error: 'Password is required.' });

    if (!isDBConnected()) {
      const demoUser = { id: 'demo', fullName: 'Demo User', email, role: 'clinician', organization: 'Demo Clinic' };
      return res.status(200).json({ success: true, token: signToken(demoUser), user: demoUser });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ success: false, error: 'Invalid email or password.' });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ success: false, error: 'Invalid email or password.' });

    const token = signToken(user);
    res.status(200).json({ success: true, token, user: user.toPublic() });
  } catch (err) { next(err); }
}

/* ── GET /api/auth/me ── */
async function getMe(req, res, next) {
  try {
    if (!isDBConnected()) return res.json({ success: true, user: req.user });
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });
    res.json({ success: true, user: user.toPublic() });
  } catch (err) { next(err); }
}

/* ── GET /api/auth/verify-email/:token ── */
async function verifyEmail(req, res, next) {
  try {
    if (!isDBConnected()) return res.json({ success: true, message: 'Email verified (demo mode).' });

    const user = await User.findOne({ verificationToken: req.params.token });
    if (!user) return res.status(400).json({ success: false, error: 'Invalid or expired verification link.' });

    user.isVerified        = true;
    user.verificationToken = undefined;
    await user.save();

    res.json({ success: true, message: 'Email verified successfully. You can now sign in.' });
  } catch (err) { next(err); }
}

/* ── POST /api/auth/forgot-password ── */
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email?.trim()) return res.status(400).json({ success: false, error: 'Email is required.' });

    // Always return success to prevent email enumeration
    if (!isDBConnected()) {
      return res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      const resetToken  = generateToken();
      user.resetToken       = resetToken;
      user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      await user.save();

      sendPasswordResetEmail(user, resetToken).catch(err =>
        console.error('[Auth] Failed to send reset email:', err.message)
      );
    }

    res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
  } catch (err) { next(err); }
}

/* ── POST /api/auth/reset-password ── */
async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    if (!token)    return res.status(400).json({ success: false, error: 'Reset token is required.' });
    if (!password) return res.status(400).json({ success: false, error: 'New password is required.' });
    if (password.length < 8) return res.status(400).json({ success: false, error: 'Password must be at least 8 characters.' });

    if (!isDBConnected()) return res.json({ success: true, message: 'Password reset (demo mode).' });

    const user = await User.findOne({
      resetToken:       token,
      resetTokenExpiry: { $gt: new Date() },
    });

    if (!user) return res.status(400).json({ success: false, error: 'Invalid or expired reset link.' });

    user.passwordHash    = password; // pre-save hook hashes it
    user.resetToken      = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully. You can now sign in.' });
  } catch (err) { next(err); }
}

module.exports = { register, login, getMe, verifyEmail, forgotPassword, resetPassword };
