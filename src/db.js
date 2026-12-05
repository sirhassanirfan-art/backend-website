import mongoose from 'mongoose';

// Vercel reuses a warm function, so we keep one connection instead of opening many
let connection = null;

export async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Add it to .env or to Vercel environment variables.');
  }

  // 0 means disconnected, so a dropped connection gets opened again
  if (!connection || mongoose.connection.readyState === 0) {
    connection = mongoose
      .connect(process.env.MONGODB_URI, {
        dbName: process.env.MONGODB_DB || 'medical_care',
        serverSelectionTimeoutMS: 8000,
      })
      .catch((error) => {
        connection = null; // let the next request retry
        throw error;
      });
  }

  return connection;
}
