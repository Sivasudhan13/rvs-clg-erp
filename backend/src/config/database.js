import mongoose from 'mongoose';
import { MONGO_URI, NODE_ENV } from './env.js';

export async function connectDB() {
  try {
    const conn = await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`[DB] MongoDB connection error: ${err.message}`);
    // Don't crash the process — let the server start and retry on next request
  }
}

mongoose.connection.on('connected', () => {
  console.log('[DB] Mongoose connected');
});

mongoose.connection.on('error', (err) => {
  console.error(`[DB] Mongoose error: ${err.message}`);
});

mongoose.connection.on('disconnected', () => {
  if (NODE_ENV !== 'test') {
    console.warn('[DB] Mongoose disconnected');
  }
});

export default connectDB;
