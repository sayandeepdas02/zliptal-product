import mongoose from 'mongoose';
import { config } from '../config/env';
import { logger } from '../utils/logger';

/**
 * One Mongoose connection per server instance, cached on globalThis so Next.js
 * hot reloads and warm serverless invocations reuse it instead of opening a new
 * pool every request. Never create a connection per request.
 */
mongoose.set('strictQuery', true);
// Fail fast instead of buffering commands while disconnected (serverless: a stuck
// invocation is more expensive than a clear error).
mongoose.set('bufferCommands', false);

const g = globalThis as unknown as { __zliptalMongo?: Promise<typeof mongoose> };

export async function connectDatabase(uri: string = config.mongoUri): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (g.__zliptalMongo) return g.__zliptalMongo;

  g.__zliptalMongo = mongoose
    .connect(uri, {
      serverSelectionTimeoutMS: 10_000,
      // Each concurrent serverless instance holds its own pool; keep it small so many
      // instances do not exhaust the Atlas connection limit.
      maxPoolSize: 10,
      autoIndex: !config.isProd, // indexes are built by `npm run db:indexes` in production
    })
    .then((m) => {
      logger.info({ db: m.connection.name }, 'MongoDB connected');
      return m;
    })
    .catch((err) => {
      g.__zliptalMongo = undefined;
      logger.error({ err }, 'MongoDB connection failed');
      throw err;
    });

  return g.__zliptalMongo;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    g.__zliptalMongo = undefined;
    logger.info('MongoDB disconnected');
  }
}

export { mongoose };
