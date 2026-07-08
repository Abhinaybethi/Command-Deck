const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const Reminder = require('../models/Reminder');
const { REMINDER_REPEAT_VALUES } = require('../models/Reminder');

const serverError = (res) =>
  res.status(500).json({ errors: [{ msg: 'Server error' }] });

// @route   GET api/reminders
// @desc    Get all reminders for the current user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const reminders = await Reminder.find({ user: req.user.id }).sort({
      time: 1,
    });
    res.json(reminders);
  } catch (err) {
    console.error(err.message);
    serverError(res);
  }
});

// @route   POST api/reminders
// @desc    Create a new reminder
// @access  Private
router.post(
  '/',
  [
    auth,
    body('title', 'Title is required').isString().trim().notEmpty(),
    body('time', 'A valid time is required').isISO8601(),
    body('repeat')
      .optional()
      .isIn(REMINDER_REPEAT_VALUES)
      .withMessage('Repeat must be one of: ' + REMINDER_REPEAT_VALUES.join(', ')),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const reminder = new Reminder({
        title: req.body.title,
        time: new Date(req.body.time),
        repeat: req.body.repeat || 'none',
        user: req.user.id,
      });
      const saved = await reminder.save();
      res.json(saved);
    } catch (err) {
      console.error(err.message);
      serverError(res);
    }
  }
);

// @route   PUT api/reminders/:id
// @desc    Update a reminder
// @access  Private
router.put(
  '/:id',
  [
    auth,
    body('title').optional().isString().trim().notEmpty(),
    body('time').optional().isISO8601(),
    body('repeat')
      .optional()
      .isIn(REMINDER_REPEAT_VALUES),
  ],
  async (req, res) => {
    const fields = {};
    if (req.body.title !== undefined) fields.title = req.body.title;
    if (req.body.time !== undefined) fields.time = new Date(req.body.time);
    if (req.body.repeat !== undefined) fields.repeat = req.body.repeat;

    if (Object.keys(fields).length === 0) {
      return res
        .status(400)
        .json({ errors: [{ msg: 'No updatable fields provided' }] });
    }

    try {
      const reminder = await Reminder.findById(req.params.id);
      if (!reminder) {
        return res
          .status(404)
          .json({ errors: [{ msg: 'Reminder not found' }] });
      }
      if (reminder.user.toString() !== req.user.id) {
        return res
          .status(401)
          .json({ errors: [{ msg: 'Not authorized' }] });
      }

      const updated = await Reminder.findByIdAndUpdate(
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

// @route   DELETE api/reminders/:id
// @desc    Delete a reminder
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) {
      return res
        .status(404)
        .json({ errors: [{ msg: 'Reminder not found' }] });
    }
    if (reminder.user.toString() !== req.user.id) {
      return res
        .status(401)
        .json({ errors: [{ msg: 'Not authorized' }] });
    }
    await Reminder.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Reminder removed' });
  } catch (err) {
    console.error(err.message);
    serverError(res);
  }
});

module.exports = router;
