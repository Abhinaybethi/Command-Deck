const mongoose = require('mongoose');

/**
 * Connect to MongoDB.
 *
 * Reads MONGODB_URI (preferred) or MONGO_URI (legacy) from the environment.
 * Exits the process with code 1 on connection failure so the supervisor
 * (nodemon, pm2, systemd, …) can restart it.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) {
    console.error(
      'MongoDB connection string missing. Set MONGODB_URI in your environment ' +
        '(see backend/.env.example).'
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
