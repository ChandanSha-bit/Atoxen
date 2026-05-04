const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');

const { analyzeIngredients, calculateSafetyScore } = require('../utils/ingredientMatcher');
const { addExplanations }       = require('../utils/aiExplainer');
const { detectProduct }         = require('../services/productDetector');
const { makeCacheKey, get: cacheGet, set: cacheSet } = require('../services/cacheService');
const { saveScan }              = require('../controllers/scanController');
const { optionalAuth }          = require('../middleware/auth');

const barcodeRules = [
  body('productName').trim().notEmpty().withMessage('Product name is required.')
    .isLength({ max: 200 }).withMessage('Product name too long.'),
];

function generateBatchId() {
  const num = Math.floor(Math.random() * 900) + 100;
  const sfx = Math.random().toString(36).substring(2, 4).toUpperCase();
  return `SS-${num}-${sfx}`;
}

/**
 * POST /analyze-barcode
 * Analyze a product by name or barcode — no image/OCR needed.
 * Body: { productName: "Maggi Noodles" }
 */
router.post('/', optionalAuth, barcodeRules, validate, async (req, res) => {
  try {
    const { productName } = req.body;

    if (!productName?.trim()) {
      return res.status(400).json({ success: false, error: 'Product name is required.' });
    }

    console.log(`[BarcodeAnalyze] Looking up: "${productName}"`);

    // ── Cache check ──
    const cacheKey    = makeCacheKey('barcode:' + productName.toLowerCase());
    const cachedResult = cacheGet(cacheKey);
    if (cachedResult) {
      console.log('[BarcodeAnalyze] Cache hit');
      return res.status(200).json({ ...cachedResult, cached: true });
    }

    // ── Product detection ──
    const detectedProduct = detectProduct(productName);

    if (!detectedProduct || !detectedProduct.ingredients?.length) {
      return res.status(404).json({
        success: false,
        error: `Product "${productName}" not found in database. Try uploading a product image instead.`,
      });
    }

    console.log(`[BarcodeAnalyze] Found: ${detectedProduct.name} (${detectedProduct.ingredients.length} ingredients)`);

    // ── Safety analysis ──
    const analyzedIngredients = analyzeIngredients(detectedProduct.ingredients);
    const score               = calculateSafetyScore(analyzedIngredients);

    // ── AI explanations ──
    const ingredientsWithExplanations = await addExplanations(analyzedIngredients);

    // ── Build response ──
    const batchId = generateBatchId();
    const summary = {
      total:    ingredientsWithExplanations.length,
      safe:     ingredientsWithExplanations.filter(i => i.status === 'Safe').length,
      moderate: ingredientsWithExplanations.filter(i => i.status === 'Moderate').length,
      harmful:  ingredientsWithExplanations.filter(i => i.status === 'Harmful').length,
      unknown:  ingredientsWithExplanations.filter(i => i.status === 'Unknown').length,
    };

    const result = {
      success: true,
      batchId,
      product:     detectedProduct.name,
      productInfo: { brand: detectedProduct.brand, category: detectedProduct.category },
      ingredients: ingredientsWithExplanations,
      score,
      summary,
      disclaimer: 'This application provides AI-based analysis for informational purposes only. Always consult a healthcare professional for medical advice.',
    };

    // ── Cache ──
    cacheSet(cacheKey, result);

    // ── Save to DB ──
    if (req.user?.id) {
      saveScan(req.user.id, {
        batchId,
        product:     result.product,
        ingredients: ingredientsWithExplanations,
        score,
        summary,
        disclaimer:  result.disclaimer,
      });
    }

    console.log(`[BarcodeAnalyze] Done — score: ${score}`);
    return res.status(200).json(result);

  } catch (error) {
    console.error('[BarcodeAnalyze] Error:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Analysis failed. Please try again.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

module.exports = router;
