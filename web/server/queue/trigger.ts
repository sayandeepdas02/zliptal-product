import { config } from '../config/env';
import { logger } from '../utils/logger';
import { withDatabase } from '../db/connect';
import { drain } from './drain';

/** How many times a drain may re-trigger itself before leaving the rest to the scheduled safety net. */
const MAX_CHAIN_DEPTH = 4;

/**
 * One background pass: drains due jobs and, if more are due, starts another invocation through the
 * internal endpoint (each invocation has its own time budget). Used after requests that enqueue work.
 */
export async function runDrainPass(origin: string, depth = 0): Promise<void> {
  const { processed, remaining } = await withDatabase(() => drain());
  logger.info({ processed, remaining, depth }, 'queue drain pass');
  if (remaining > 0 && depth < MAX_CHAIN_DEPTH && config.cronSecret) {
    try {
      await fetch(`${origin}/api/internal/queue/drain?depth=${depth + 1}`, {
        headers: { authorization: `Bearer ${config.cronSecret}` },
        signal: AbortSignal.timeout(3000),
      });
    } catch {
      /* the scheduled sweeper will pick up the rest */
    }
  }
}
