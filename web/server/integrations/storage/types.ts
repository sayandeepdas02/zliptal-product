import type { FileRef } from '../../../lib/shared';

export interface UploadInput {
  key: string;
  body: Buffer;
  contentType: string;
  fileName: string;
}

export interface DownloadUrlOptions {
  /** 'inline' (default) renders in-browser; 'attachment' forces a download. */
  disposition?: 'inline' | 'attachment';
  /**
   * Externally-reachable origin to build the URL against (e.g. derived from
   * the incoming request's protocol/host), taking precedence over the
   * server's own `PUBLIC_API_URL` config. Only meaningful for providers that
   * build URLs against this server (the mock/local provider); ignored by
   * providers that return an already-absolute external URL (e.g. S3).
   */
  originOverride?: string;
}

/** Provider-agnostic object storage (spec §127). Files never live in Mongo. */
export interface StorageProvider {
  readonly name: string;
  upload(input: UploadInput): Promise<FileRef>;
  /** Short-lived signed URL the browser can GET (spec §63). */
  createDownloadUrl(
    ref: Pick<FileRef, 'storageKey' | 'fileName' | 'mimeType'>,
    ttlSec?: number,
    opts?: DownloadUrlOptions,
  ): Promise<string>;
  /** Permanent, unsigned URL for assets meant to be public (e.g. workspace logos). */
  getPublicUrl(key: string): string;
  /** Fetch the raw bytes (used server-side by the resume parser). */
  download(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;

  // ---- Direct-to-storage uploads (Vercel caps request bodies at 4.5MB) ----
  /** Presigned PUT the browser uses to upload straight to storage. Type and length are pinned by the signature. */
  createUploadUrl(input: { key: string; contentType: string; contentLength: number; ttlSec?: number; originOverride?: string }): Promise<PresignedUpload>;
  /** Size and content type of a stored object, or null when it does not exist. */
  head(key: string): Promise<{ size: number; contentType?: string } | null>;
  /** Bytes `[start, end]` (inclusive) of a stored object — used to check magic bytes without downloading the file. */
  readRange(key: string, start: number, end: number): Promise<Buffer>;
  /** Move (copy + delete) an object, e.g. from `pending/` to its final key. */
  move(fromKey: string, toKey: string): Promise<void>;
}

export interface PresignedUpload {
  url: string;
  method: 'PUT';
  /** Headers the browser must send with the PUT. */
  headers: Record<string, string>;
}

export type { FileRef };
