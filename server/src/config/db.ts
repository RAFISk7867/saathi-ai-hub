import mongoose from 'mongoose';
import { env } from './env';
import { logger } from '../utils/logger';

export type DatabaseMode = 'live-mongodb' | 'disconnected';

let connected = false;

export const getDatabaseMode = (): DatabaseMode =>
  connected && mongoose.connection.readyState === 1 ? 'live-mongodb' : 'disconnected';

export const isMongoConnected = (): boolean =>
  connected && mongoose.connection.readyState === 1;

export async function connectDatabase(): Promise<void> {
  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required. Please configure a MongoDB Atlas or local MongoDB connection string.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  connected = true;
  logger.info('Connected to MongoDB (persistent Mongoose mode).', {
    dbName: mongoose.connection.name,
  });
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    connected = false;
  }
}
