import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { config } from '@/server/config/env';
import { MOCK_STORAGE_ROOT as ROOT, signMockUrl } from '@/server/integrations/storage/mock';

/** Development/test only: stands in for the presigned PUT URL of S3/R2 when the mock storage provider is used. */
export async function PUT(req: Request): Promise<Response> {
  if (config.isProd) return new Response('Not found', { status: 404 });
  const q = new URL(req.url).searchParams;
  const key = q.get('key') ?? '';
  const exp = Number(q.get('exp') ?? 0);
  const sig = q.get('sig') ?? '';
  const mime = q.get('mime') ?? 'application/octet-stream';
  if (!key || !exp || !sig) return new Response('Bad request', { status: 400 });
  if (Date.now() > exp) return new Response('Link expired', { status: 403 });
  const expected = Buffer.from(signMockUrl(key, exp, mime, 'upload'));
  const given = Buffer.from(sig);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return new Response('Invalid signature', { status: 403 });
  const full = path.join(ROOT, key);
  if (!full.startsWith(ROOT + path.sep)) return new Response('Invalid key', { status: 403 });
  await fs.promises.mkdir(path.dirname(full), { recursive: true });
  await fs.promises.writeFile(full, Buffer.from(await req.arrayBuffer()));
  return new Response(null, { status: 200 });
}
