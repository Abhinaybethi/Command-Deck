const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const Schedule = require('../models/Schedule');

const serverError = (res) =>
  res.status(500).json({ errors: [{ msg: 'Server error' }] });

// @route   GET api/schedule
router.get('/', auth, async (req, res) => {
  try {
    const items = await Schedule.find({ user: req.user.id }).sort({ time: 1 });
    res.json(items);
  } catch (err) {
    console.error(err.message);
    serverError(res);
  }
});

// @route   POST api/schedule
router.post(
  '/',
  [
    auth,
    body('title', 'Title is required')
      .isString()
      .trim()
      .notEmpty()
      .isLength({ max: 200 }),
    body('time', 'A valid time is required').isISO8601(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      const item = new Schedule({
        title: req.body.title,
        time: new Date(req.body.time),
        user: req.user.id,
      });
      const saved = await item.save();
      res.json(saved);
    } catch (err) {
      console.error(err.message);
      serverError(res);
    }
  }
);

// @route   PUT api/schedule/:id
router.put(
  '/:id',
  [
    auth,
    body('title').optional().isString().trim().notEmpty().isLength({ max: 200 }),
    body('time').optional().isISO8601(),
  ],
  async (req, res) => {
    const fields = {};
    if (req.body.title !== undefined) fields.title = req.body.title;
    if (req.body.time !== undefined) fields.time = new Date(req.body.time);
    if (Object.keys(fields).length === 0) {
      return res
        .status(400)
        .json({ errors: [{ msg: 'No updatable fields provided' }] });
    }
    try {
      const item = await Schedule.findById(req.params.id);
      if (!item) {
        return res
          .status(404)
          .json({ errors: [{ msg: 'Schedule item not found' }] });
      }
      if (item.user.toString() !== req.user.id) {
        return res
          .status(401)
          .json({ errors: [{ msg: 'Not authorized' }] });
      }
      const updated = await Schedule.findByIdAndUpdate(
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

// @route   DELETE api/schedule/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await Schedule.findById(req.params.id);
    if (!item) {
      return res
        .status(404)
        .json({ errors: [{ msg: 'Schedule item not found' }] });
    }
    if (item.user.toString() !== req.user.id) {
      return res
        .status(401)
        .json({ errors: [{ msg: 'Not authorized' }] });
    }
    await Schedule.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Schedule item removed' });
  } catch (err) {
    console.error(err.message);
    serverError(res);
  }
});

module.exports = router;
