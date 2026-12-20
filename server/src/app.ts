import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { getDatabaseMode } from './config/db';
import { generalLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import aiRoutes from './routes/ai';
import healthcareRoutes from './routes/healthcare';
import {
  historyRouter,
  savedResourcesRouter,
  dietPlansRouter,
  conversationsRouter,
} from './routes/history';
import feedbackRoutes from './routes/feedback';
import adminRoutes from './routes/admin';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  const allowedOrigins = env.CLIENT_URL.split(',').map((o) => o.trim());
  if (process.env.VERCEL_URL) {
    allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
  }
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
          return cb(null, true);
        }
        return cb(null, false);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  if (!env.isTest) {
    app.use(morgan('dev'));
  }

  app.use('/api', generalLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        service: 'Saathi AI Hub API',
        version: '2.0.0',
        databaseMode: getDatabaseMode(),
        geminiConfigured: env.hasGeminiKey,
        smtpConfigured: env.hasSmtpConfig,
        cloudinaryConfigured: env.hasCloudinaryConfig,
        allowDemoFallback: env.allowDemoFallback,
        environment: env.NODE_ENV,
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/healthcare', healthcareRoutes);
  app.use('/api/history', historyRouter);
  app.use('/api/saved-resources', savedResourcesRouter);
  app.use('/api/diet-plans', dietPlansRouter);
  app.use('/api/conversations', conversationsRouter);
  app.use('/api/feedback', feedbackRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
