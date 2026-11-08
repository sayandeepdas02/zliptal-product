import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Router } from 'express';
import { MOCK_STORAGE_ROOT as ROOT, signMockUrl as sign } from '../../../web/server/integrations/storage/mock';
import { notFound, forbidden } from '../../../web/server/utils/errors';

/**
 * Serves mock-stored files behind the same signed-URL contract as S3. Mounted
 * unconditionally; only serves files with a valid, unexpired signature.
 * Express-only: lives in the backend until the Express app is retired.
 */
export const mockStorageRouter = Router();
mockStorageRouter.get('/files/mock', (req, res, next) => {
  try {
    const key = String(req.query.key ?? '');
    const exp = Number(req.query.exp ?? 0);
    const sig = String(req.query.sig ?? '');
    const mime = String(req.query.mime ?? 'application/octet-stream');
    const disposition = req.query.disposition === 'attachment' ? 'attachment' : 'inline';
    const fileName = String(req.query.fileName ?? path.basename(key));
    if (!key || !exp || !sig) throw notFound('File not found');
    if (Date.now() > exp) throw forbidden('Link expired');
    const expected = sign(key, exp, mime, disposition);
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      throw forbidden('Invalid signature');
    }
    // Prevent path traversal.
    const full = path.join(ROOT, key);
    if (!full.startsWith(ROOT + path.sep)) throw forbidden('Invalid key');
    if (!fs.existsSync(full)) throw notFound('File not found');
    res.setHeader('Content-Type', mime);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `${disposition}; filename="${fileName.replace(/"/g, '')}"`);
    fs.createReadStream(full).pipe(res);
  } catch (err) {
    next(err);
  }
});

/** Unsigned, permanent access for assets meant to be public (e.g. workspace logos). */
mockStorageRouter.get('/files/public/*', (req, res, next) => {
  try {
    const key = String((req.params as unknown as string[])[0] ?? '');
    const full = path.join(ROOT, key);
    if (!full.startsWith(ROOT + path.sep) || !fs.existsSync(full)) throw notFound('File not found');
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(key)}"`);
    fs.createReadStream(full).pipe(res);
  } catch (err) {
    next(err);
  }
});
