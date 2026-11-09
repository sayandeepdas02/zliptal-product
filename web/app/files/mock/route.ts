import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { config } from '@/server/config/env';
import { MOCK_STORAGE_ROOT as ROOT, signMockUrl } from '@/server/integrations/storage/mock';

/** Development/test only: serves locally stored mock files behind the same signed-URL contract as S3. */
export async function GET(req: Request): Promise<Response> {
  if (config.isProd) return new Response('Not found', { status: 404 });
  const q = new URL(req.url).searchParams;
  const key = q.get('key') ?? '';
  const exp = Number(q.get('exp') ?? 0);
  const sig = q.get('sig') ?? '';
  const mime = q.get('mime') ?? 'application/octet-stream';
  const disposition = q.get('disposition') === 'attachment' ? 'attachment' : 'inline';
  const fileName = q.get('fileName') ?? path.basename(key);
  if (!key || !exp || !sig) return new Response('File not found', { status: 404 });
  if (Date.now() > exp) return new Response('Link expired', { status: 403 });
  const expected = Buffer.from(signMockUrl(key, exp, mime, disposition));
  const given = Buffer.from(sig);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return new Response('Invalid signature', { status: 403 });
  const full = path.join(ROOT, key);
  if (!full.startsWith(ROOT + path.sep) || !fs.existsSync(full)) return new Response('File not found', { status: 404 });
  return new Response(new Uint8Array(fs.readFileSync(full)), {
    headers: {
      'content-type': mime,
      'x-content-type-options': 'nosniff',
      'content-disposition': `${disposition}; filename="${fileName.replace(/"/g, '')}"`,
    },
  });
}
