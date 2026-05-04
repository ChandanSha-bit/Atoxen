const Scan           = require('../models/Scan');
const mongoose       = require('mongoose');
const { isDBConnected } = require('../config/db');

// Helper: check if string is a valid MongoDB ObjectId
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id) && /^[a-f\d]{24}$/i.test(String(id));
}

/* ── GET /api/scans ── */
async function getScans(req, res, next) {
  try {
    if (!isDBConnected()) {
      return res.json({ success: true, scans: [], total: 0, message: 'Database not connected.' });
    }

    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip  = (page - 1) * limit;

    const [scans, total] = await Promise.all([
      Scan.find({ userId: req.user.id })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .select('-rawText -ingredients.description -ingredients.sideEffects'),
      Scan.countDocuments({ userId: req.user.id }),
    ]);

    res.json({ success: true, scans, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
}

/* ── GET /api/scans/:id ── */
async function getScan(req, res, next) {
  try {
    if (!isDBConnected()) {
      return res.status(503).json({ success: false, error: 'Database not connected.' });
    }
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, error: 'Scan not found.' });
    }
    const scan = await Scan.findOne({ _id: req.params.id, userId: req.user.id });
    if (!scan) return res.status(404).json({ success: false, error: 'Scan not found.' });
    res.json({ success: true, scan });
  } catch (err) {
    next(err);
  }
}

/* ── DELETE /api/scans/:id ── */
async function deleteScan(req, res, next) {
  try {
    if (!isDBConnected()) {
      return res.status(503).json({ success: false, error: 'Database not connected.' });
    }
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, error: 'Scan not found.' });
    }
    const scan = await Scan.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!scan) return res.status(404).json({ success: false, error: 'Scan not found.' });
    res.json({ success: true, message: 'Scan deleted.' });
  } catch (err) {
    next(err);
  }
}

/**
 * Save a scan result to DB (called internally from analyze route)
 */
async function saveScan(userId, scanData) {
  if (!isDBConnected()) return null;
  try {
    return await Scan.create({ userId, ...scanData });
  } catch (err) {
    console.error('[ScanController] Failed to save scan:', err.message);
    return null;
  }
}

module.exports = { getScans, getScan, deleteScan, saveScan };
