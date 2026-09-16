const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models/Schemas');
const mockDb = require('../config/mockDb');

const generateToken = (id, email, role, first_name, last_name) => {
  return jwt.sign(
    { id, email, role, first_name, last_name },
    process.env.JWT_SECRET || 'supersecretjwtkeyfornextstopairlinebookingsystem2026',
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { email, password, first_name, last_name, phone } = req.body;

    if (!email || !password || !first_name || !last_name) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    // Check if running in db or mock
    if (global.dbConnected) {
      const userExists = await User.findOne({ email });
      if (userExists) {
        return res.status(400).json({ success: false, message: 'User already exists' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      const user = await User.create({
        email,
        password_hash,
        first_name,
        last_name,
        phone,
        role: 'passenger'
      });

      res.status(201).json({
        success: true,
        user: {
          id: user._id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role
        },
        token: generateToken(user._id, user.email, user.role, user.first_name, user.last_name)
      });
    } else {
      // In-Memory mock
      const userExists = mockDb.users.find(u => u.email === email);
      if (userExists) {
        return res.status(400).json({ success: false, message: 'User already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      const newUser = {
        _id: `u-${Date.now()}`,
        email,
        password_hash,
        first_name,
        last_name,
        phone,
        role: 'passenger',
        created_at: new Date(),
        updated_at: new Date()
      };

      mockDb.users.push(newUser);

      res.status(201).json({
        success: true,
        user: {
          id: newUser._id,
          email: newUser.email,
          first_name: newUser.first_name,
          last_name: newUser.last_name,
          role: newUser.role
        },
        token: generateToken(newUser._id, newUser.email, newUser.role, newUser.first_name, newUser.last_name)
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    if (global.dbConnected) {
      const user = await User.findOne({ email });
      if (user && (await bcrypt.compare(password, user.password_hash))) {
        res.json({
          success: true,
          user: {
            id: user._id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            role: user.role
          },
          token: generateToken(user._id, user.email, user.role, user.first_name, user.last_name)
        });
      } else {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
      }
    } else {
      // In-Memory mock
      const user = mockDb.users.find(u => u.email === email);
      if (user && (await bcrypt.compare(password, user.password_hash))) {
        res.json({
          success: true,
          user: {
            id: user._id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            role: user.role
          },
          token: generateToken(user._id, user.email, user.role, user.first_name, user.last_name)
        });
      } else {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
      }
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerUser, loginUser, getProfile };
