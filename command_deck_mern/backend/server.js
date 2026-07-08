const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');

const app = express();
const port = process.env.PORT || 5000;

// Security & parsing middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
      : true,
  })
);
app.use(express.json({ limit: '10mb' }));

// Rate limit auth endpoints — slow down credential stuffing / spam registrations
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { errors: [{ msg: 'Too many requests, please try again later.' }] },
});
app.use('/api/auth', authLimiter);
app.use('/api/users', authLimiter);

// Routes
app.use('/api/users', require('./routes/users'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/reminders', require('./routes/reminders'));
app.use('/api/notes', require('./routes/notes'));
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/schedule', require('./routes/schedule'));
app.use('/api/voice', require('./routes/voice'));

app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'command-deck-api' });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ errors: [{ msg: 'Route not found' }] });
});

// Global error handler — keep responses JSON-shaped
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err.stack || err.message || err);
  res.status(500).json({ errors: [{ msg: 'Server error' }] });
});

// Connect DB and start server
connectDB().then(() => {
  app.listen(port, () => console.log(`Server started on port ${port}`));
});
