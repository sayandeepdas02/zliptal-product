import fs from 'node:fs';
import path from 'node:path';
import { config } from '@/server/config/env';
import { MOCK_STORAGE_ROOT as ROOT } from '@/server/integrations/storage/mock';

/** Development/test only: unsigned access to mock-stored public assets (workspace logos). */
export async function GET(_req: Request, ctx: { params: Promise<{ key: string[] }> }): Promise<Response> {
  if (config.isProd) return new Response('Not found', { status: 404 });
  const key = ((await ctx.params).key ?? []).join('/');
  const full = path.join(ROOT, key);
  if (!full.startsWith(ROOT + path.sep) || !fs.existsSync(full)) return new Response('File not found', { status: 404 });
  return new Response(new Uint8Array(fs.readFileSync(full)), {
    headers: { 'content-disposition': `inline; filename="${path.basename(key)}"` },
  });
}
