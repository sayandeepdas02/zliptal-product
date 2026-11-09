import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { FileRef } from '../../../lib/shared';
import type { DownloadUrlOptions, PresignedUpload, StorageProvider, UploadInput } from './types';
import { config } from '../../config/env';
import { notFound } from '../../utils/errors';

export const MOCK_STORAGE_ROOT = path.resolve(process.cwd(), '.storage');
const ROOT = MOCK_STORAGE_ROOT;
const SIGN_SECRET = config.auth.testTokenSecret + ':storage';

export function signMockUrl(key: string, exp: number, mime: string, disposition: string): string {
  return crypto.createHmac('sha256', SIGN_SECRET).update(`${key}:${exp}:${mime}:${disposition}`).digest('base64url');
}

/** Local-filesystem storage used when no S3/R2 keys are configured. */
export class MockStorageProvider implements StorageProvider {
  readonly name = 'mock';

  async upload(input: UploadInput): Promise<FileRef> {
    const full = path.join(ROOT, input.key);
    await fs.promises.mkdir(path.dirname(full), { recursive: true });
    await fs.promises.writeFile(full, input.body);
    return {
      storageKey: input.key,
      fileName: input.fileName,
      fileSize: input.body.length,
      mimeType: input.contentType,
    };
  }

  async createDownloadUrl(
    ref: Pick<FileRef, 'storageKey' | 'fileName' | 'mimeType'>,
    ttlSec = 300,
    opts?: DownloadUrlOptions,
  ): Promise<string> {
    const exp = Date.now() + ttlSec * 1000;
    const disposition = opts?.disposition ?? 'inline';
    const mime = ref.mimeType || 'application/octet-stream';
    const sig = signMockUrl(ref.storageKey, exp, mime, disposition);
    const qs = new URLSearchParams({
      key: ref.storageKey,
      exp: String(exp),
      sig,
      mime,
      disposition,
      fileName: ref.fileName,
    });
    const origin = opts?.originOverride || config.publicApiUrl;
    return `${origin}/files/mock?${qs.toString()}`;
  }

  getPublicUrl(key: string): string {
    return `${config.publicApiUrl}/files/public/${key}`;
  }

  async download(key: string): Promise<Buffer> {
    const full = path.join(ROOT, key);
    if (!full.startsWith(ROOT + path.sep)) throw notFound('Invalid key');
    return fs.promises.readFile(full);
  }

  async delete(key: string): Promise<void> {
    const full = path.join(ROOT, key);
    await fs.promises.rm(full, { force: true });
  }

  async createUploadUrl(input: { key: string; contentType: string; contentLength: number; ttlSec?: number; originOverride?: string }): Promise<PresignedUpload> {
    const exp = Date.now() + (input.ttlSec ?? 600) * 1000;
    const sig = signMockUrl(input.key, exp, input.contentType, 'upload');
    const qs = new URLSearchParams({ key: input.key, exp: String(exp), sig, mime: input.contentType });
    const origin = input.originOverride || config.publicApiUrl;
    return { url: `${origin}/files/mock-upload?${qs.toString()}`, method: 'PUT', headers: { 'Content-Type': input.contentType } };
  }

  async head(key: string): Promise<{ size: number; contentType?: string } | null> {
    const full = path.join(ROOT, key);
    if (!full.startsWith(ROOT + path.sep)) return null;
    try {
      const st = await fs.promises.stat(full);
      return { size: st.size };
    } catch {
      return null;
    }
  }

  async readRange(key: string, start: number, end: number): Promise<Buffer> {
    const full = path.join(ROOT, key);
    if (!full.startsWith(ROOT + path.sep)) throw notFound('Invalid key');
    const fh = await fs.promises.open(full, 'r');
    try {
      const buf = Buffer.alloc(end - start + 1);
      const { bytesRead } = await fh.read(buf, 0, buf.length, start);
      return buf.subarray(0, bytesRead);
    } finally {
      await fh.close();
    }
  }

  async move(fromKey: string, toKey: string): Promise<void> {
    const from = path.join(ROOT, fromKey);
    const to = path.join(ROOT, toKey);
    if (!from.startsWith(ROOT + path.sep) || !to.startsWith(ROOT + path.sep)) throw notFound('Invalid key');
    await fs.promises.mkdir(path.dirname(to), { recursive: true });
    await fs.promises.rename(from, to);
  }
}
