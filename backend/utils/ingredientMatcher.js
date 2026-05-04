const ingredientsDB = require('../data/ingredients.json');

/**
 * Normalize a string for comparison
 */
function normalize(str) {
  return str.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
}

/**
 * Find a matching ingredient in the database.
 * Priority order:
 *   1. Exact name match
 *   2. Exact alias match
 *   3. Input is a substring of DB name (only if DB name is short, ≤ 4 words)
 *   4. DB name is a substring of input (only if DB name is ≥ 4 chars)
 *   5. Alias substring match (same rules)
 */
function findIngredient(ingredientName) {
  const input = normalize(ingredientName);
  if (!input || input.length < 2) return null;

  // ── Pass 1: exact name match ──
  for (const ing of ingredientsDB) {
    if (normalize(ing.name) === input) return ing;
  }

  // ── Pass 2: exact alias match ──
  for (const ing of ingredientsDB) {
    for (const alias of ing.aliases || []) {
      if (normalize(alias) === input) return ing;
    }
  }

  // ── Pass 3: input contains DB name (DB name must be ≥ 4 chars to avoid false positives) ──
  for (const ing of ingredientsDB) {
    const dbName = normalize(ing.name);
    if (dbName.length >= 4 && input.includes(dbName)) return ing;
  }

  // ── Pass 4: DB name contains input (input must be ≥ 5 chars) ──
  for (const ing of ingredientsDB) {
    const dbName = normalize(ing.name);
    if (input.length >= 5 && dbName.includes(input)) return ing;
  }

  // ── Pass 5: alias substring (alias must be ≥ 4 chars) ──
  for (const ing of ingredientsDB) {
    for (const alias of ing.aliases || []) {
      const a = normalize(alias);
      if (a.length >= 4 && input.includes(a)) return ing;
      if (input.length >= 5 && a.includes(input)) return ing;
    }
  }

  return null;
}

/**
 * Analyze a list of ingredient names — deduplicate by matched DB name first.
 */
function analyzeIngredients(ingredientNames) {
  const seen = new Set(); // track matched DB names to avoid duplicates
  const results = [];

  for (const name of ingredientNames) {
    if (!name || name.trim().length < 2) continue;

    const match = findIngredient(name);

    if (match) {
      // Skip if we already have this DB ingredient in results
      if (seen.has(match.name)) continue;
      seen.add(match.name);

      results.push({
        name:        match.name,
        rawName:     name,
        cas:         match.cas || null,
        status:      match.safety,
        description: match.description,
        sideEffects: match.sideEffects,
        matched:     true,
      });
    } else {
      // For unmatched, deduplicate by normalized raw name
      const key = normalize(name);
      if (seen.has(key)) continue;
      seen.add(key);

      results.push({
        name:        name,
        rawName:     name,
        cas:         null,
        status:      'Unknown',
        description: 'This ingredient was not found in our database.',
        sideEffects: 'No data available.',
        matched:     false,
      });
    }
  }

  return results;
}

/**
 * Calculate overall safety score.
 * Safe = 2pts, Moderate = 1pt, Harmful = 0pts — normalized to 0-100.
 */
function calculateSafetyScore(analyzedIngredients) {
  if (!analyzedIngredients || analyzedIngredients.length === 0) return 0;

  const known = analyzedIngredients.filter(i => i.status !== 'Unknown');
  if (known.length === 0) return 50;

  const maxScore    = known.length * 2;
  const actualScore = known.reduce((sum, i) => {
    if (i.status === 'Safe')     return sum + 2;
    if (i.status === 'Moderate') return sum + 1;
    return sum; // Harmful = 0
  }, 0);

  return Math.round((actualScore / maxScore) * 100);
}

module.exports = { analyzeIngredients, calculateSafetyScore, findIngredient };
