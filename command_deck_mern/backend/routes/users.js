const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { check, validationResult } = require('express-validator');
const User = require('../models/User');

const TOKEN_TTL = process.env.JWT_EXPIRES_IN || '1h';

function signToken(userId) {
  const payload = { user: { id: userId } };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: TOKEN_TTL });
}

// @route   POST api/users
// @desc    Register a new user
// @access  Public
router.post(
  '/',
  [
    check('name', 'Please add a name').not().isEmpty().isLength({ max: 100 }),
    check('email', 'Please include a valid email').isEmail(),
    check(
      'password',
      'Please enter a password with 6 or more characters'
    ).isLength({ min: 6 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password } = req.body;
    const normalizedEmail = String(email).toLowerCase().trim();

    try {
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) {
        return res
          .status(400)
          .json({ errors: [{ msg: 'User already exists' }] });
      }

      // The User model hashes the password in a pre-save hook.
      const user = new User({ name, email: normalizedEmail, password });
      await user.save();

      return res.json({ token: signToken(user.id) });
    } catch (err) {
      console.error(err.message);
      return res
        .status(500)
        .json({ errors: [{ msg: 'Server error' }] });
    }
  }
);

module.exports = router;
