const { validationResult } = require('express-validator');

/**
 * Run after express-validator chains.
 * Returns 400 with all validation errors if any exist.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array().map(e => e.msg).join(', '),
      details: errors.array(),
    });
  }
  next();
}

module.exports = validate;
