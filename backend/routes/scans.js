const express = require('express');
const router  = express.Router();
const { getScans, getScan, deleteScan } = require('../controllers/scanController');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { generatePDF } = require('../services/pdfService');
const Scan = require('../models/Scan');
const { isDBConnected } = require('../config/db');

router.get('/',    requireAuth, getScans);
router.get('/:id', requireAuth, getScan);
router.delete('/:id', requireAuth, deleteScan);

/* ── GET /api/scans/:id/pdf ── */
router.get('/:id/pdf', optionalAuth, async (req, res, next) => {
  try {
    let scanData;

    // Try to load from DB first
    if (isDBConnected() && req.user?.id) {
      const scan = await Scan.findOne({ _id: req.params.id, userId: req.user.id });
      if (scan) scanData = scan.toObject();
    }

    // Fallback: accept scan data in request body (for localStorage-only scans)
    if (!scanData && req.query.inline === '1') {
      return res.status(404).json({ success: false, error: 'Scan not found in database.' });
    }

    if (!scanData) {
      return res.status(404).json({ success: false, error: 'Scan not found.' });
    }

    const userData = req.user || {};
    const filename = `atoxen-report-${scanData.batchId || req.params.id}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const doc = generatePDF(scanData, userData);
    doc.pipe(res);
  } catch (err) {
    next(err);
  }
});

/* ── POST /api/scans/pdf ── (generate PDF from raw scan data — no DB needed) ── */
router.post('/pdf', optionalAuth, (req, res, next) => {
  try {
    const scanData = req.body;
    if (!scanData || !scanData.ingredients) {
      return res.status(400).json({ success: false, error: 'Scan data is required.' });
    }

    const userData = req.user || {};
    const filename = `atoxen-report-${scanData.batchId || Date.now()}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const doc = generatePDF(scanData, userData);
    doc.pipe(res);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
