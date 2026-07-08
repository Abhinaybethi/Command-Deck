const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const Note = require('../models/Note');

const serverError = (res) =>
  res.status(500).json({ errors: [{ msg: 'Server error' }] });

// @route   GET api/notes
router.get('/', auth, async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id }).sort({ date: -1 });
    res.json(notes);
  } catch (err) {
    console.error(err.message);
    serverError(res);
  }
});

// @route   POST api/notes
router.post(
  '/',
  [
    auth,
    body('content', 'Content is required')
      .isString()
      .trim()
      .notEmpty()
      .isLength({ max: 5000 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      const note = new Note({
        content: req.body.content,
        user: req.user.id,
      });
      const saved = await note.save();
      res.json(saved);
    } catch (err) {
      console.error(err.message);
      serverError(res);
    }
  }
);

// @route   PUT api/notes/:id
router.put(
  '/:id',
  [
    auth,
    body('content', 'Content is required')
      .optional()
      .isString()
      .trim()
      .notEmpty()
      .isLength({ max: 5000 }),
  ],
  async (req, res) => {
    if (req.body.content === undefined) {
      return res
        .status(400)
        .json({ errors: [{ msg: 'No updatable fields provided' }] });
    }
    try {
      const note = await Note.findById(req.params.id);
      if (!note) {
        return res
          .status(404)
          .json({ errors: [{ msg: 'Note not found' }] });
      }
      if (note.user.toString() !== req.user.id) {
        return res
          .status(401)
          .json({ errors: [{ msg: 'Not authorized' }] });
      }
      const updated = await Note.findByIdAndUpdate(
        req.params.id,
        { $set: { content: req.body.content } },
        { new: true }
      );
      res.json(updated);
    } catch (err) {
      console.error(err.message);
      serverError(res);
    }
  }
);

// @route   DELETE api/notes/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res
        .status(404)
        .json({ errors: [{ msg: 'Note not found' }] });
    }
    if (note.user.toString() !== req.user.id) {
      return res
        .status(401)
        .json({ errors: [{ msg: 'Not authorized' }] });
    }
    await Note.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Note removed' });
  } catch (err) {
    console.error(err.message);
    serverError(res);
  }
});

module.exports = router;
