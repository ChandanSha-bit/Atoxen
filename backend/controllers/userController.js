const bcrypt = require('bcryptjs');
const User   = require('../models/User');
const { isDBConnected } = require('../config/db');

/* ── GET /api/user/profile ── */
async function getProfile(req, res, next) {
  try {
    if (!isDBConnected()) {
      return res.json({ success: true, user: req.user });
    }
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });
    res.json({ success: true, user: user.toPublic() });
  } catch (err) { next(err); }
}

/* ── PUT /api/user/profile ── */
async function updateProfile(req, res, next) {
  try {
    const { fullName, organization } = req.body;

    if (!isDBConnected()) {
      return res.json({
        success: true,
        message: 'Profile updated (demo mode).',
        user: { ...req.user, fullName: fullName || req.user.fullName, organization: organization || '' },
      });
    }

    const updates = {};
    if (fullName?.trim())     updates.fullName     = fullName.trim();
    if (organization !== undefined) updates.organization = organization.trim();

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });

    res.json({ success: true, message: 'Profile updated.', user: user.toPublic() });
  } catch (err) { next(err); }
}

/* ── PUT /api/user/password ── */
async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword) return res.status(400).json({ success: false, error: 'Current password is required.' });
    if (!newPassword)      return res.status(400).json({ success: false, error: 'New password is required.' });
    if (newPassword.length < 8) return res.status(400).json({ success: false, error: 'New password must be at least 8 characters.' });

    if (!isDBConnected()) {
      return res.json({ success: true, message: 'Password changed (demo mode).' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });

    const valid = await user.comparePassword(currentPassword);
    if (!valid) return res.status(401).json({ success: false, error: 'Current password is incorrect.' });

    user.passwordHash = newPassword; // pre-save hook will hash it
    await user.save();

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) { next(err); }
}

/* ── PUT /api/user/settings ── */
// Stores user preferences (openai key, language, etc.)
// We store these in a `settings` field on the User model
async function updateSettings(req, res, next) {
  try {
    const { openaiKey, language, aiExplanations } = req.body;

    if (!isDBConnected()) {
      return res.json({ success: true, message: 'Settings saved (demo mode).' });
    }

    const settingsUpdate = {};
    if (openaiKey !== undefined)      settingsUpdate['settings.openaiKey']      = openaiKey;
    if (language !== undefined)       settingsUpdate['settings.language']       = language;
    if (aiExplanations !== undefined) settingsUpdate['settings.aiExplanations'] = aiExplanations;

    await User.findByIdAndUpdate(req.user.id, { $set: settingsUpdate });

    res.json({ success: true, message: 'Settings saved.' });
  } catch (err) { next(err); }
}

/* ── GET /api/user/settings ── */
async function getSettings(req, res, next) {
  try {
    if (!isDBConnected()) {
      return res.json({ success: true, settings: {} });
    }

    const user = await User.findById(req.user.id).select('settings');
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });

    res.json({ success: true, settings: user.settings || {} });
  } catch (err) { next(err); }
}

module.exports = { getProfile, updateProfile, changePassword, updateSettings, getSettings };
