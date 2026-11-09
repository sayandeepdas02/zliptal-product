import crypto from 'node:crypto';
import { config } from '@/server/config/env';
import { connectDatabase } from '@/server/db/connect';
import { drain } from '@/server/queue/drain';
import { logger } from '@/server/utils/logger';

export const dynamic = 'force-dynamic';
/** A drain pass may run jobs for up to its budget (240s); Hobby allows functions up to 300s. */
export const maxDuration = 300;

function authorised(req: Request): boolean {
  const secret = config.cronSecret;
  if (!secret) return false; // never open: the endpoint is disabled until CRON_SECRET is set
  const got = req.headers.get('authorization') ?? '';
  const want = `Bearer ${secret}`;
  const a = Buffer.from(got);
  const b = Buffer.from(want);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Runs due background jobs (resume parsing, screening, emails, webhooks, billing events, campaigns).
 * Called by a Vercel Schedule as a safety net, and by drain passes that chain themselves. Normally jobs
 * run right after the request that enqueued them (see the route kernel).
 */
async function handle(req: Request): Promise<Response> {
  if (!authorised(req)) {
    return Response.json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } }, { status: 401 });
  }
  try {
    await connectDatabase();
    const result = await drain();
    return Response.json({ success: true, data: result });
  } catch (err) {
    logger.error({ err }, 'queue drain failed');
    return Response.json({ success: false, error: { code: 'INTERNAL', message: 'Drain failed' } }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
