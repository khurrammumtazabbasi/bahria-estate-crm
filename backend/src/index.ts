import dotenv from 'dotenv';
dotenv.config();

import fs from 'fs';
import path from 'path';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './config/db';

import authRoutes from './routes/authRoutes';
import leadRoutes from './routes/leadRoutes';
import userRoutes from './routes/userRoutes';

const app = express();

// Build allowed CORS origins list (local dev + Docker single-container + deployed Vercel frontend)
const allowedOrigins = [
  'http://localhost:5173',
  `http://localhost:${process.env.PORT || 5000}`,
  ...(process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map((u) => u.trim().replace(/\/+$/, ''))
    : [])
];

// Middlewares
app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true
  })
);
app.use(express.json());

// Ensure MongoDB is connected on every serverless request
app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  await connectDB();
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/users', userRoutes);

// Health Check Route
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'Bahria Estate CRM Backend is Live & Running',
    office: 'Commercial Zone, Sector C, Bahria Town Lahore',
    endpoints: {
      auth: ['/api/auth/register', '/api/auth/login', '/api/auth/me'],
      leads: ['/api/leads', '/api/leads/stats', '/api/leads/bulk-import', '/api/leads/send-campaign', '/api/leads/:id/reassign'],
      users: ['/api/users', '/api/users/dropdown']
    },
    timestamp: new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })
  });
});

// Serve built React frontend in single-container Docker production mode
const publicDir = path.join(__dirname, '../public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(publicDir, 'index.html'));
  });
}

// Start local HTTP server only when not running on Vercel Serverless
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`[Server] Backend running on http://localhost:${PORT}`);
    });
  });
}

export default app;
