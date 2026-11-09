import { config } from '../../config/env';
import { logger } from '../../utils/logger';
import { MockStorageProvider } from './mock';
import { S3StorageProvider } from './s3';
import type { StorageProvider } from './types';

let instance: StorageProvider | null = null;

function create(): StorageProvider {
  if (config.providers.mockAll) return new MockStorageProvider();
  const s = config.providers.storage;
  if (!s.accessKey || !s.secretKey) {
    // Never fall back to the local-disk mock in production: it would silently lose uploads on a read-only filesystem.
    if (config.isProd) throw new Error('File storage is not configured (STORAGE_ENDPOINT / STORAGE_ACCESS_KEY / STORAGE_SECRET_KEY / STORAGE_BUCKET)');
    return new MockStorageProvider();
  }
  return new S3StorageProvider();
}

export function getStorageProvider(): StorageProvider {
  if (!instance) {
    instance = create();
    logger.info({ provider: instance.name }, 'Storage provider selected');
  }
  return instance;
}

export function __resetStorageProvider(): void {
  instance = null;
}

export * from './types';
