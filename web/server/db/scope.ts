import { AsyncLocalStorage } from 'node:async_hooks';
import mongoose, { type Connection } from 'mongoose';
import { config } from '../config/env';
import { logger } from '../utils/logger';

/**
 * Per-request database connections.
 *
 * Cloudflare Workers forbid using an I/O object (a socket, a stream) created in one request from
 * another request, so the process-wide pooled connection that works on Node and Vercel fails there
 * ("Cannot perform I/O on behalf of a different request"). In per-request mode each request opens
 * its own short-lived connection, `withDatabase()` makes it the connection every model resolves to
 * (via AsyncLocalStorage, see ./model), and it is closed when the request and its background work
 * are done. On Node and Vercel the shared pool is kept (mode "shared"): nothing changes there.
 *
 *   DB_MODE=per-request | shared   (default: per-request on Workers, shared everywhere else)
 */

interface Scope {
  conn: Connection;
  /** The request itself plus each background task still using the connection. */
  pending: number;
  closed: boolean;
}

const als = new AsyncLocalStorage<Scope>();

export function isPerRequestMode(): boolean {
  const forced = process.env.DB_MODE;
  if (forced) return forced === 'per-request';
  return typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers';
}

/** The connection the current request's models should use, or undefined for the shared default. */
export function currentConnection(): Connection | undefined {
  const scope = als.getStore();
  if (scope && !scope.closed) return scope.conn;
  if (isPerRequestMode() && mongoose.connection.readyState !== 1) {
    throw new Error('Database used outside a request scope in per-request mode: wrap the work in withDatabase().');
  }
  return undefined;
}

async function open(uri: string): Promise<Connection> {
  const conn = mongoose
    .createConnection(uri, {
      serverSelectionTimeoutMS: 10_000,
      // Concurrent queries within one request may use a few sockets; each costs a handshake.
      maxPoolSize: 4,
      minPoolSize: 0,
      autoIndex: false, // indexes are built by `npm run db:indexes`
    });
  // Register every model up front (about 3 ms for all of them) so populate() can resolve refs.
  for (const [name, m] of Object.entries(mongoose.models)) conn.model(name, m.schema);
  const t0 = Date.now();
  await conn.asPromise();
  logger.info({ ms: Date.now() - t0 }, 'request database connection opened');
  return conn;
}

async function release(scope: Scope): Promise<void> {
  scope.pending -= 1;
  if (scope.pending > 0 || scope.closed) return;
  scope.closed = true;
  try {
    await scope.conn.close();
  } catch (err) {
    logger.warn({ err }, 'closing request database connection failed');
  }
}

/**
 * Runs `fn` with a database connection. Per-request mode: opens one (or joins the one already open
 * for this request). Shared mode: runs `fn` against the default connection, connecting it if needed
 * (the caller supplies `connectShared`).
 */
export async function withDatabase<T>(fn: () => Promise<T>, connectShared: () => Promise<unknown>): Promise<T> {
  if (!isPerRequestMode()) {
    await connectShared();
    return fn();
  }
  const existing = als.getStore();
  if (existing && !existing.closed) return fn();

  const scope: Scope = { conn: await open(config.mongoUri), pending: 1, closed: false };
  try {
    return await als.run(scope, fn);
  } finally {
    await release(scope);
  }
}

/**
 * Runs background work (after the response is sent) on the request's connection, keeping it open
 * until the work finishes. If the request's connection is already closed, the work opens its own.
 */
export function runInDatabaseScope<T>(fn: () => Promise<T>, connectShared: () => Promise<unknown>): Promise<T> {
  const scope = als.getStore();
  if (!isPerRequestMode() || !scope || scope.closed) return withDatabase(fn, connectShared);
  scope.pending += 1;
  return als.run(scope, async () => {
    try {
      return await fn();
    } finally {
      await release(scope);
    }
  });
}
