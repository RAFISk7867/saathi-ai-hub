import { createApp } from './app';
import { env } from './config/env';
import { connectDatabase } from './config/db';
import { bootstrapMongoData } from './services/bootstrapData';
import { logger } from './utils/logger';

async function bootstrap() {
  await connectDatabase();
  await bootstrapMongoData();
  const app = createApp();

  app.listen(env.PORT, () => {
    logger.info(`Saathi AI Hub API running on http://localhost:${env.PORT}`, {
      databaseMode: 'live-mongodb',
      geminiConfigured: env.hasGeminiKey,
      smtpConfigured: env.hasSmtpConfig,
      cloudinaryConfigured: env.hasCloudinaryConfig,
      allowDemoFallback: env.allowDemoFallback,
      env: env.NODE_ENV,
    });
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server — MongoDB connection is required.', {
    error: err instanceof Error ? err.message : String(err),
  });
  process.exit(1);
});
