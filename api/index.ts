import type { IncomingMessage, ServerResponse } from 'http';
import mongoose from 'mongoose';
import { createApp } from '../server/src/app';
import { connectDatabase } from '../server/src/config/db';
import { bootstrapMongoData } from '../server/src/services/bootstrapData';

const app = createApp();

let dbReadyPromise: Promise<void> | null = null;

async function ensureDbReady() {
  if (mongoose.connection.readyState === 1) return;
  if (!dbReadyPromise) {
    dbReadyPromise = (async () => {
      await connectDatabase();
      await bootstrapMongoData();
    })().catch((err) => {
      dbReadyPromise = null;
      throw err;
    });
  }
  return dbReadyPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    await ensureDbReady();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database connection failed';
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        success: false,
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: `Cannot connect to MongoDB: ${message}. Please set a reachable MONGODB_URI (MongoDB Atlas) in Vercel Environment Variables.`,
        },
      })
    );
    return;
  }

  return app(req as any, res as any);
}
