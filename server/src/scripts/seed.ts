import { connectDatabase, disconnectDatabase, getDatabaseMode } from '../config/db';
import { bootstrapMongoData } from '../services/bootstrapData';
import { logger } from '../utils/logger';

async function seed() {
  await connectDatabase();
  await bootstrapMongoData();
  logger.info(`Seed check complete on ${getDatabaseMode()}.`);
  await disconnectDatabase();
}

seed().catch((err) => {
  logger.error('Seed failed', { error: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});
