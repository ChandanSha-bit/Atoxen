const express  = require('express');
const router   = express.Router();
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');

const { extractTextFromImage }  = require('../utils/ocr');
const { processOCRText }        = require('../utils/textProcessor');
const { analyzeIngredients, calculateSafetyScore } = require('../utils/ingredientMatcher');
const { addExplanations }       = require('../utils/aiExplainer');
const { detectProduct }         = require('../services/productDetector');
const { makeCacheKey, get: cacheGet, set: cacheSet } = require('../services/cacheService');
const { saveScan }              = require('../controllers/scanController');
const { optionalAuth }          = require('../middleware/auth');

// ── Multer setup ──
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename:    (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/bmp', 'image/tiff'];
  allowed.includes(file.mimetype) ? cb(null, true) : cb(new Error('Invalid file type.'), false);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

// ── Generate batch ID ──
function generateBatchId() {
  const num = Math.floor(Math.random() * 900) + 100;
  const sfx = Math.random().toString(36).substring(2, 4).toUpperCase();
  return `SS-${num}-${sfx}`;
}

/**
 * POST /analyze
 */
router.post('/', optionalAuth, upload.single('image'), async (req, res) => {
  const filePath = req.file?.path;

  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image file provided.' });
    }

    console.log(`[Analyze] Processing: ${req.file.originalname}`);

    // ── Step 1: OCR ──
    console.log('[Analyze] Step 1: OCR...');
    const rawText = await extractTextFromImage(filePath);

    if (!rawText || rawText.trim().length < 5) {
      return res.status(422).json({
        success: false,
        error: 'Could not extract readable text from the image. Please ensure the image is clear.',
      });
    }

    // ── Step 2: Cache check ──
    const cacheKey    = makeCacheKey(rawText);
    const cachedResult = cacheGet(cacheKey);
    if (cachedResult) {
      console.log('[Analyze] Cache hit — returning cached result');
      return res.status(200).json({ ...cachedResult, cached: true });
    }

    // ── Step 3: Product detection ──
    console.log('[Analyze] Step 2: Product detection...');
    // Check for product hint from barcode tab (X-Product-Hint header)
    const productHint = req.headers['x-product-hint'];
    const detectedProduct = productHint
      ? detectProduct(productHint)   // use hint directly
      : detectProduct(rawText);      // use OCR text
    let ingredientNames;

    if (detectedProduct && detectedProduct.ingredients?.length > 0) {
      console.log(`[Analyze] Product found: ${detectedProduct.name} — using stored ingredients`);
      ingredientNames = detectedProduct.ingredients;
    } else {
      // ── Step 4: Text processing ──
      console.log('[Analyze] Step 3: Parsing ingredients from OCR text...');
      ingredientNames = processOCRText(rawText);
    }

    if (!ingredientNames || ingredientNames.length === 0) {
      return res.status(422).json({
        success: false,
        error: 'No ingredients could be identified. Please upload a clear image of a product ingredient list.',
        rawText: rawText.substring(0, 500),
      });
    }

    console.log(`[Analyze] Found ${ingredientNames.length} ingredients`);

    // ── Step 5: Safety analysis ──
    console.log('[Analyze] Step 4: Analyzing safety...');
    const analyzedIngredients = analyzeIngredients(ingredientNames);
    const score               = calculateSafetyScore(analyzedIngredients);

    // ── Step 6: AI explanations ──
    console.log('[Analyze] Step 5: Generating AI explanations...');
    const ingredientsWithExplanations = await addExplanations(analyzedIngredients);

    // ── Step 7: Build response ──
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
      product:     detectedProduct ? detectedProduct.name : null,
      productInfo: detectedProduct ? {
        brand:    detectedProduct.brand,
        category: detectedProduct.category,
      } : null,
      ingredients: ingredientsWithExplanations,
      score,
      summary,
      rawText:     rawText.substring(0, 1000),
      disclaimer:  'This application provides AI-based analysis for informational purposes only. Always consult a healthcare professional for medical advice.',
    };

    // ── Step 8: Cache result ──
    cacheSet(cacheKey, result);

    // ── Step 9: Save to DB (if user is authenticated) ──
    if (req.user?.id) {
      saveScan(req.user.id, {
        batchId,
        product:     result.product,
        rawText:     rawText.substring(0, 2000),
        ingredients: ingredientsWithExplanations,
        score,
        summary,
        disclaimer:  result.disclaimer,
      });
    }

    console.log(`[Analyze] Done — score: ${score}, product: ${result.product || 'unknown'}`);
    return res.status(200).json(result);

  } catch (error) {
    console.error('[Analyze] Error:', error.message);

    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, error: 'File exceeds 10MB limit.' });
    }

    return res.status(500).json({
      success: false,
      error: 'Analysis failed. Please try again.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  } finally {
    // Clean up temp file
    if (filePath && fs.existsSync(filePath)) {
      fs.unlink(filePath, () => {});
    }
  }
});

module.exports = router;
