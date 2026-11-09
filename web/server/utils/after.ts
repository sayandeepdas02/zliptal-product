import { after } from 'next/server';
import { logger } from './logger';

/**
 * Runs `fn` after the response has been sent (Next.js `after`, which keeps the serverless
 * function alive until it finishes). Outside a request scope (scripts, tests) it falls back
 * to a plain fire-and-forget promise.
 */
export function runAfter(fn: () => Promise<unknown> | unknown): void {
  const wrapped = async () => {
    try {
      await fn();
    } catch (err) {
      logger.error({ err }, 'after() task failed');
    }
  };
  try {
    after(wrapped);
  } catch {
    void wrapped();
  }
}
