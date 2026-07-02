const { verifyToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');
const { User } = require('../models');

async function protect(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new ApiError(401, 'You must be logged in to do that.');
    }
    const token = header.split(' ')[1];
    const decoded = verifyToken(token);

    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password_hash'] },
    });
    if (!user) throw new ApiError(401, 'This account no longer exists.');

    req.user = user;
    next();
  } catch (err) {
    next(new ApiError(401, 'Your session is invalid or has expired. Please log in again.'));
  }
}

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new ApiError(403, 'Admin access is required for this action.'));
  }
  next();
}

module.exports = { protect, adminOnly };
