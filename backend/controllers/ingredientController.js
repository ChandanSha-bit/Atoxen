const ingredientsDB = require('../data/ingredients.json');

/* ── GET /api/ingredients ── */
function getIngredients(req, res) {
  const { search, safety, page = 1, limit = 50 } = req.query;

  let results = [...ingredientsDB];

  // Filter by safety level
  if (safety && ['Safe', 'Moderate', 'Harmful'].includes(safety)) {
    results = results.filter(i => i.safety === safety);
  }

  // Search by name or alias
  if (search) {
    const q = search.toLowerCase().trim();
    results = results.filter(i =>
      i.name.toLowerCase().includes(q) ||
      (i.aliases || []).some(a => a.toLowerCase().includes(q))
    );
  }

  // Pagination
  const total    = results.length;
  const pageNum  = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, parseInt(limit));
  const paginated = results.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.json({
    success: true,
    ingredients: paginated,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
  });
}

/* ── GET /api/ingredients/:name ── */
function getIngredient(req, res) {
  const name = req.params.name.toLowerCase().trim();

  const ingredient = ingredientsDB.find(i =>
    i.name.toLowerCase() === name ||
    (i.aliases || []).some(a => a.toLowerCase() === name)
  );

  if (!ingredient) {
    return res.status(404).json({ success: false, error: `Ingredient "${req.params.name}" not found.` });
  }

  res.json({ success: true, ingredient });
}

module.exports = { getIngredients, getIngredient };
