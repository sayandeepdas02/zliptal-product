import './_env';
import { connectDatabase, disconnectDatabase, mongoose } from '../server/db/connect';
import '../server/models'; // register all models
import { logger } from '../server/utils/logger';

/**
 * "Migration" for MongoDB = ensure every model's indexes exist (spec §121).
 * Safe to run repeatedly.
 */
async function main() {
  await connectDatabase();
  const names = Object.keys(mongoose.models);
  const failed: string[] = [];
  for (const name of names) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await mongoose.models[name].syncIndexes();
    } catch (err) {
      // One model's index conflict must not stop the rest from being synced (e.g. Offer declares two
      // `applicationId` indexes with the same auto-generated name). Keep going, report, and fail at the end.
      failed.push(name);
      logger.error({ err, model: name }, 'Index sync failed');
    }
  }
  logger.info({ models: names, failed }, 'Indexes synced');
  await disconnectDatabase();
  if (failed.length) process.exit(1);
}

main().catch((err) => {
  logger.error({ err }, 'Migration failed');
  process.exit(1);
});
