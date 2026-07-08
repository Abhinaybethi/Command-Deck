const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const Expense = require('../models/Expense');

const serverError = (res) =>
  res.status(500).json({ errors: [{ msg: 'Server error' }] });

// @route   GET api/expenses
router.get('/', auth, async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user.id }).sort({
      date: -1,
    });
    res.json(expenses);
  } catch (err) {
    console.error(err.message);
    serverError(res);
  }
});

// @route   POST api/expenses
router.post(
  '/',
  [
    auth,
    body('amount', 'Please enter a valid amount')
      .isFloat({ gt: 0, lt: 1_000_000_000 }),
    body('category', 'Category is required')
      .isString()
      .trim()
      .notEmpty()
      .isLength({ max: 50 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      const expense = new Expense({
        amount: req.body.amount,
        category: req.body.category,
        user: req.user.id,
      });
      const saved = await expense.save();
      res.json(saved);
    } catch (err) {
      console.error(err.message);
      serverError(res);
    }
  }
);

// @route   PUT api/expenses/:id
router.put(
  '/:id',
  [
    auth,
    body('amount').optional().isFloat({ gt: 0, lt: 1_000_000_000 }),
    body('category')
      .optional()
      .isString()
      .trim()
      .notEmpty()
      .isLength({ max: 50 }),
  ],
  async (req, res) => {
    const fields = {};
    if (req.body.amount !== undefined) fields.amount = req.body.amount;
    if (req.body.category !== undefined) fields.category = req.body.category;
    if (Object.keys(fields).length === 0) {
      return res
        .status(400)
        .json({ errors: [{ msg: 'No updatable fields provided' }] });
    }
    try {
      const expense = await Expense.findById(req.params.id);
      if (!expense) {
        return res
          .status(404)
          .json({ errors: [{ msg: 'Expense not found' }] });
      }
      if (expense.user.toString() !== req.user.id) {
        return res
          .status(401)
          .json({ errors: [{ msg: 'Not authorized' }] });
      }
      const updated = await Expense.findByIdAndUpdate(
        req.params.id,
        { $set: fields },
        { new: true }
      );
      res.json(updated);
    } catch (err) {
      console.error(err.message);
      serverError(res);
    }
  }
);

// @route   DELETE api/expenses/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res
        .status(404)
        .json({ errors: [{ msg: 'Expense not found' }] });
    }
    if (expense.user.toString() !== req.user.id) {
      return res
        .status(401)
        .json({ errors: [{ msg: 'Not authorized' }] });
    }
    await Expense.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Expense removed' });
  } catch (err) {
    console.error(err.message);
    serverError(res);
  }
});

module.exports = router;
