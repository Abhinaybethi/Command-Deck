const mongoose = require('mongoose');

const REMINDER_REPEAT_VALUES = ['none', 'daily', 'weekly', 'monthly'];

const ReminderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  time: {
    // Stored as a Date so the frontend can sort / filter by day consistently.
    type: Date,
    required: true,
  },
  repeat: {
    type: String,
    enum: REMINDER_REPEAT_VALUES,
    default: 'none',
  },
  lastTriggered: {
    type: Date,
    default: null,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Reminder', ReminderSchema);
module.exports.REMINDER_REPEAT_VALUES = REMINDER_REPEAT_VALUES;
