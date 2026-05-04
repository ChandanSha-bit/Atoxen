const { getAllProducts } = require('../services/productDetector');
const indianProducts    = require('../data/indian_products.json');

/* ── GET /products ── */
function getProducts(req, res) {
  const { search, category, brand, page = 1, limit = 20 } = req.query;

  let results = [...indianProducts];

  if (category) {
    results = results.filter(p => p.category?.toLowerCase() === category.toLowerCase());
  }

  if (brand) {
    results = results.filter(p => p.brand?.toLowerCase().includes(brand.toLowerCase()));
  }

  if (search) {
    const q = search.toLowerCase().trim();
    results = results.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q) ||
      (p.aliases || []).some(a => a.toLowerCase().includes(q))
    );
  }

  const total    = results.length;
  const pageNum  = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, parseInt(limit));
  const paginated = results.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.json({
    success: true,
    products: paginated.map(p => ({
      name:     p.name,
      brand:    p.brand,
      category: p.category,
      barcode:  p.barcode,
      ingredientCount: (p.ingredients || []).length,
    })),
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
  });
}

/* ── GET /products/:name ── */
function getProduct(req, res) {
  const name = req.params.name.toLowerCase().trim();

  const product = indianProducts.find(p =>
    p.name.toLowerCase() === name ||
    (p.aliases || []).some(a => a.toLowerCase() === name) ||
    p.barcode === name
  );

  if (!product) {
    return res.status(404).json({ success: false, error: `Product "${req.params.name}" not found.` });
  }

  res.json({ success: true, product });
}

module.exports = { getProducts, getProduct };
