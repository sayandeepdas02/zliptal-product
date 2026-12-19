import crypto from 'node:crypto';
import * as Sentry from '@sentry/nextjs';
import type { JobQueueType } from '../../lib/shared';
import { claimNextJob, completeJob, countDueJobs, failJob, recoverStuckJobs } from './job-queue';
import { config } from '../config/env';
import { logger } from '../utils/logger';
import { ensureEventSubscribers } from '../events/bootstrap';
import { handlers } from './handlers';

// Created on first use: Cloudflare Workers forbid generating random values at module scope.
let workerIdCache: string | undefined;
const getWorkerId = () => (workerIdCache ??= `drain-${crypto.randomBytes(4).toString('hex')}`);

/** Process exactly one due job if there is one. Returns true when a job was handled. */
export async function processOnce(): Promise<boolean> {
  const job = await claimNextJob(getWorkerId());
  if (!job) return false;

  const log = logger.child({ jobId: job.id, jobType: job.type });
  const handler = handlers[job.type as JobQueueType];

  if (!handler) {
    log.warn('no handler registered — completing as no-op');
    await completeJob(job.id);
    return true;
  }

  try {
    const result = await handler(job.payload, {
      jobId: job.id,
      attempts: job.attempts ?? 0,
      maxAttempts: job.maxAttempts ?? config.worker.maxAttempts,
      logger: log,
      idempotencyKey: job.idempotencyKey ?? undefined,
    });
    await completeJob(job.id, result);
    log.debug('job completed');
  } catch (err) {
    Sentry.captureException(err, { tags: { jobType: job.type, jobId: job.id } });
    const outcome = await failJob(job, err as Error);
    log.warn({ outcome, err }, 'job failed');
  }
  return true;
}

export interface DrainResult {
  processed: number;
  /** Jobs still due after this pass (the caller may trigger another pass). */
  remaining: number;
}

/**
 * Runs due jobs until `budgetMs` is spent or the queue is empty. Replaces the always-on Render
 * worker: it is called right after requests that enqueue work (Next.js `after()`) and by the Worker's
 * Schedule as a safety net for retries, delayed jobs and stuck jobs. Claiming is atomic, so
 * overlapping drains never run the same job twice.
 */
export async function drain(opts: { budgetMs?: number } = {}): Promise<DrainResult> {
  ensureEventSubscribers();
  const deadline = Date.now() + (opts.budgetMs ?? 240_000);
  const recovered = await recoverStuckJobs();
  if (recovered > 0) logger.info({ recovered }, 'recovered stuck jobs');

  let processed = 0;
  while (Date.now() < deadline) {
    // eslint-disable-next-line no-await-in-loop
    if (!(await processOnce())) break;
    processed++;
  }
  return { processed, remaining: await countDueJobs() };
}
