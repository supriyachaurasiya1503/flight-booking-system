const jwt = require('jsonwebtoken');
const { User } = require('../models/Schemas');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkeyfornextstopairlinebookingsystem2026');

      // Set user in request. Handle mock environment if db is not connected
      if (!global.dbConnected) {
        // Fallback for local mock user
        req.user = {
          _id: decoded.id,
          email: decoded.email,
          role: decoded.role || 'passenger',
          first_name: decoded.first_name || 'Passenger',
          last_name: decoded.last_name || 'User'
        };
      } else {
        req.user = await User.findById(decoded.id).select('-password_hash');
      }
      
      return next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied. Administrator privileges required.' });
  }
};

module.exports = { protect, adminOnly };
