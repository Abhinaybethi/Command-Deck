const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    // Simple but pragmatic email shape check; full RFC is overkill here.
    match: [/^\S+@\S+\.\S+$/, 'Please include a valid email'],
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

// Encrypt password using bcrypt when it's set or changed.
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

// Match user-entered plaintext password to the stored bcrypt hash.
UserSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', UserSchema);
