const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');

const VoiceHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  command: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500,
  },
  action: {
    type: String,
    trim: true,
    maxlength: 500,
  },
  recognized: {
    type: Boolean,
    default: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const VoiceHistory = mongoose.model('VoiceHistory', VoiceHistorySchema);

const serverError = (res) =>
  res.status(500).json({ errors: [{ msg: 'Server error' }] });

// @route   POST api/voice — record a voice command
router.post(
  '/',
  [
    auth,
    body('command', 'Command text is required')
      .isString()
      .trim()
      .notEmpty()
      .isLength({ max: 500 }),
    body('action').optional().isString().isLength({ max: 500 }),
    body('recognized').optional().isBoolean(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      const entry = new VoiceHistory({
        user: req.user.id,
        command: req.body.command,
        action: req.body.action,
        recognized: req.body.recognized !== false,
      });
      const saved = await entry.save();
      res.json(saved);
    } catch (err) {
      console.error(err.message);
      serverError(res);
    }
  }
);

// @route   GET api/voice — list current user's voice history
router.get('/', auth, async (req, res) => {
  try {
    const history = await VoiceHistory.find({ user: req.user.id })
      .sort({ date: -1 })
      .limit(200);
    res.json(history);
  } catch (err) {
    console.error(err.message);
    serverError(res);
  }
});

// @route   DELETE api/voice — clear current user's voice history
router.delete('/', auth, async (req, res) => {
  try {
    await VoiceHistory.deleteMany({ user: req.user.id });
    res.json({ msg: 'Voice history cleared' });
  } catch (err) {
    console.error(err.message);
    serverError(res);
  }
});

// @route   DELETE api/voice/:id — delete a single voice history entry
router.delete('/:id', auth, async (req, res) => {
  try {
    const entry = await VoiceHistory.findById(req.params.id);
    if (!entry) {
      return res
        .status(404)
        .json({ errors: [{ msg: 'Voice record not found' }] });
    }
    if (entry.user.toString() !== req.user.id) {
      return res
        .status(401)
        .json({ errors: [{ msg: 'Not authorized' }] });
    }
    await VoiceHistory.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Voice record removed' });
  } catch (err) {
    console.error(err.message);
    serverError(res);
  }
});

module.exports = router;
