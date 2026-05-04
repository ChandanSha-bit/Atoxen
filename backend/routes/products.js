const express = require('express');
const router  = express.Router();
const { getProducts, getProduct } = require('../controllers/productController');

router.get('/',      getProducts);
router.get('/:name', getProduct);

module.exports = router;
