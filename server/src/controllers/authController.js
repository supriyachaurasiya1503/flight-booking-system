const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { signToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');

function sanitizeUser(user) {
  const { password_hash, ...rest } = user.toJSON();
  return rest;
}

async function register(req, res, next) {
  try {
    const { email, password, first_name, last_name, phone } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      throw new ApiError(409, 'An account with that email already exists.');
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      password_hash,
      first_name,
      last_name,
      phone,
      role: 'customer',
    });

    const token = signToken({ id: user.user_id, role: user.role });
    res.status(201).json({ success: true, token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) throw new ApiError(401, 'Incorrect email or password.');

    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) throw new ApiError(401, 'Incorrect email or password.');

    const token = signToken({ id: user.user_id, role: user.role });
    res.json({ success: true, token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    res.json({ success: true, user: req.user });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { first_name, last_name, phone } = req.body;
    const user = await User.findByPk(req.user.user_id);
    if (!user) throw new ApiError(404, 'User not found.');

    if (first_name !== undefined) user.first_name = first_name;
    if (last_name !== undefined) user.last_name = last_name;
    if (phone !== undefined) user.phone = phone;
    await user.save();

    res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me, updateProfile };
