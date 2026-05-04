const express = require('express');
const router  = express.Router();
const { getIngredients, getIngredient } = require('../controllers/ingredientController');

router.get('/',     getIngredients);
router.get('/:name', getIngredient);

module.exports = router;
