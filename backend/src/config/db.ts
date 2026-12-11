import mongoose from 'mongoose';

// Connect to MongoDB Atlas using URI from .env (reuses existing connection in serverless)
const connectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState >= 1) {
    return;
  }

  try {
    const uri = process.env.MONGODB_URI || '';
    const conn = await mongoose.connect(uri);
    console.log(`[DB] MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    // Log error without crashing the server so diagnostics remain visible
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error(`[DB] MongoDB Connection Error: ${message}`);
    console.log('[DB] Running server without DB connection. Please update your MONGODB_URI in .env');
  }
};

export default connectDB;
