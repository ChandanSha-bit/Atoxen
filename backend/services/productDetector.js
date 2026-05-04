const products = require('../data/indian_products.json');

/**
 * Normalize string for comparison
 */
function normalize(str) {
  return str.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
}

/**
 * Simple fuzzy score: count how many words from query appear in target
 */
function fuzzyScore(query, target) {
  const qWords = normalize(query).split(/\s+/).filter(w => w.length > 2);
  const tNorm  = normalize(target);
  if (!qWords.length) return 0;
  const matches = qWords.filter(w => tNorm.includes(w));
  return matches.length / qWords.length;
}

/**
 * Try to detect a known Indian product from OCR text
 * @param {string} ocrText - Raw OCR extracted text
 * @returns {object|null} - Matched product or null
 */
function detectProduct(ocrText) {
  if (!ocrText || ocrText.trim().length < 3) return null;

  const text = normalize(ocrText);
  let bestMatch = null;
  let bestScore = 0;

  for (const product of products) {
    // Check product name
    const nameScore = fuzzyScore(product.name, text) * 1.0
                    + fuzzyScore(text, product.name) * 0.5;

    // Check aliases
    let aliasScore = 0;
    for (const alias of (product.aliases || [])) {
      const s = fuzzyScore(alias, text) * 1.0 + fuzzyScore(text, alias) * 0.5;
      if (s > aliasScore) aliasScore = s;
    }

    // Check barcode match
    let barcodeScore = 0;
    if (product.barcode && text.includes(product.barcode)) {
      barcodeScore = 1.5; // Strong signal
    }

    const total = Math.max(nameScore, aliasScore) + barcodeScore;

    if (total > bestScore && total >= 0.5) {
      bestScore = total;
      bestMatch = product;
    }
  }

  if (bestMatch) {
    console.log(`[ProductDetector] Matched: "${bestMatch.name}" (score: ${bestScore.toFixed(2)})`);
  }

  return bestMatch || null;
}

/**
 * Get all products (for GET /products endpoint)
 */
function getAllProducts() {
  return products.map(p => ({
    name:     p.name,
    brand:    p.brand,
    category: p.category,
    barcode:  p.barcode,
  }));
}

module.exports = { detectProduct, getAllProducts };
