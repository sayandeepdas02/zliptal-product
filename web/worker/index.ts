import handler from 'vinext/server/fetch-handler';

export * from 'vinext/server/fetch-handler';

/**
 * The Worker entry: vinext's request handler plus the cron that replaces the Vercel Schedule in
 * vercel.json. Every 15 minutes it calls the queue drain route (retries and delayed jobs), which
 * checks the CRON_SECRET bearer exactly as it did for Vercel.
 */
interface Env {
  CRON_SECRET: string;
  PUBLIC_APP_URL?: string;
}

export default {
  fetch: handler.fetch,
  async scheduled(_controller: unknown, env: Env, ctx: { waitUntil(p: Promise<unknown>): void }) {
    const base = env.PUBLIC_APP_URL || 'https://internal.invalid';
    const req = new Request(`${base}/api/internal/queue/drain`, { headers: { authorization: `Bearer ${env.CRON_SECRET}` } });
    ctx.waitUntil(
      (handler.fetch as (r: Request, e: unknown, c: unknown) => Promise<Response>)(req, env, ctx).then(async (res) => {
        if (!res.ok) console.error(`queue drain cron failed: ${res.status} ${await res.text()}`);
      }),
    );
  },
};
