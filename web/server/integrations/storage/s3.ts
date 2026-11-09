import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  CopyObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { FileRef } from '../../../lib/shared';
import type { DownloadUrlOptions, PresignedUpload, StorageProvider, UploadInput } from './types';
import { config } from '../../config/env';

/** Key prefixes of assets that must be publicly readable (served through `getPublicUrl`). */
const PUBLIC_PREFIXES = ['logos/', 'careers-avatars/', 'careers-covers/'];

/** S3-compatible storage — works for AWS S3 and Cloudflare R2 (via endpoint). */
export class S3StorageProvider implements StorageProvider {
  readonly name = 's3';
  private client: S3Client;
  private bucket: string;
  private publicBucket: string;

  constructor() {
    const s = config.providers.storage;
    this.bucket = s.bucket;
    this.publicBucket = s.publicBucket;
    this.client = new S3Client({
      region: s.region || 'auto',
      endpoint: s.endpoint || undefined,
      forcePathStyle: Boolean(s.endpoint), // needed for R2 / MinIO
      credentials: { accessKeyId: s.accessKey, secretAccessKey: s.secretKey },
    });
  }

  /** Public assets live in the optional public bucket (when configured); everything else, resumes included, stays private. */
  private bucketFor(key: string): string {
    return this.publicBucket && PUBLIC_PREFIXES.some((p) => key.startsWith(p)) ? this.publicBucket : this.bucket;
  }

  async upload(input: UploadInput): Promise<FileRef> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucketFor(input.key),
        Key: input.key,
        Body: input.body,
        ContentType: input.contentType,
      }),
    );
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
    const disposition = opts?.disposition ?? 'inline';
    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.bucketFor(ref.storageKey),
        Key: ref.storageKey,
        ResponseContentDisposition: `${disposition}; filename="${ref.fileName}"`,
      }),
      { expiresIn: ttlSec },
    );
  }

  getPublicUrl(key: string): string {
    const s = config.providers.storage;
    if (s.publicUrl) return `${s.publicUrl.replace(/\/+$/, '')}/${key}`;
    // Fallback: path-style URL against the configured endpoint/bucket (works for
    // publicly-readable buckets without a dedicated CDN domain configured).
    const bucket = this.bucketFor(key);
    const base = s.endpoint ? s.endpoint.replace(/\/+$/, '') : `https://${bucket}.s3.${s.region}.amazonaws.com`;
    return s.endpoint ? `${base}/${bucket}/${key}` : `${base}/${key}`;
  }

  async download(key: string): Promise<Buffer> {
    const res = await this.client.send(new GetObjectCommand({ Bucket: this.bucketFor(key), Key: key }));
    const bytes = await res.Body!.transformToByteArray();
    return Buffer.from(bytes);
  }

  async delete(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucketFor(key), Key: key }));
  }

  async createUploadUrl(input: { key: string; contentType: string; contentLength: number; ttlSec?: number }): Promise<PresignedUpload> {
    const url = await getSignedUrl(
      this.client,
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: input.key,
        ContentType: input.contentType,
        ContentLength: input.contentLength,
      }),
      // Sign the type and length so the browser cannot upload something different.
      { expiresIn: input.ttlSec ?? 600, signableHeaders: new Set(['content-type', 'content-length']) },
    );
    return { url, method: 'PUT', headers: { 'Content-Type': input.contentType } };
  }

  async head(key: string): Promise<{ size: number; contentType?: string } | null> {
    try {
      const res = await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
      return { size: res.ContentLength ?? 0, contentType: res.ContentType };
    } catch (err) {
      const status = (err as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
      if (status === 404 || (err as { name?: string }).name === 'NotFound') return null;
      throw err;
    }
  }

  async readRange(key: string, start: number, end: number): Promise<Buffer> {
    const res = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key, Range: `bytes=${start}-${end}` }));
    return Buffer.from(await res.Body!.transformToByteArray());
  }

  async move(fromKey: string, toKey: string): Promise<void> {
    await this.client.send(
      new CopyObjectCommand({
        Bucket: this.bucket,
        CopySource: `${this.bucket}/${encodeURIComponent(fromKey).replace(/%2F/g, '/')}`,
        Key: toKey,
      }),
    );
    await this.delete(fromKey);
  }
}
