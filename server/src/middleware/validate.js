const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

// Run after express-validator check(...) middlewares to collect errors
// into a single, consistently-shaped ApiError.
function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
    return next(new ApiError(400, 'Please fix the highlighted fields and try again.', errors));
  }
  next();
}

module.exports = validate;
