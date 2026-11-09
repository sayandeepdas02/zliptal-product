import { payloadTooLarge, unsupportedMediaType } from '../utils/errors';
import type { UploadedFile } from './context';

/**
 * Multipart upload specs for the endpoints that still receive files through the API
 * (small images and the bulk-import CSV). They replace the multer configs. Vercel caps a
 * request body at 4.5MB, so anything larger goes direct to storage with a presigned URL
 * (the public application flow) instead.
 */
const IMAGE_MIME = ['image/png', 'image/jpeg', 'image/webp'];
const IMAGE_MESSAGE = 'Please upload a PNG, JPEG, or WEBP image';

export interface UploadSpec {
  field: string;
  maxBytes: number;
  mimes: string[];
  /** Thrown for a disallowed type. When unset the file is silently ignored (multer's `cb(null, false)`). */
  rejectMessage?: string;
}

export const UPLOADS = {
  logoUpload: { field: 'logo', maxBytes: 1 * 1024 * 1024, mimes: IMAGE_MIME, rejectMessage: IMAGE_MESSAGE },
  avatarUpload: { field: 'avatar', maxBytes: 1 * 1024 * 1024, mimes: IMAGE_MIME, rejectMessage: IMAGE_MESSAGE },
  coverImageUpload: { field: 'coverImage', maxBytes: 2 * 1024 * 1024, mimes: IMAGE_MIME, rejectMessage: IMAGE_MESSAGE },
  /** CSV only; capped under Vercel's 4.5MB body limit (about 25–40k rows). */
  bulkImportUpload: { field: 'file', maxBytes: 4 * 1024 * 1024, mimes: ['text/csv', 'application/vnd.ms-excel'] },
} satisfies Record<string, UploadSpec>;

export type UploadName = keyof typeof UPLOADS;

/** Vercel rejects bodies over 4.5MB before they reach the function; mirror that with a clear error. */
export const MAX_BODY_BYTES = 4.5 * 1024 * 1024;

export async function parseMultipart(
  req: Request,
  upload: UploadName,
): Promise<{ fields: Record<string, string>; files: Record<string, UploadedFile[]> }> {
  const spec: UploadSpec = UPLOADS[upload];
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY_BYTES) throw payloadTooLarge('File is too large');

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    throw unsupportedMediaType('Expected a multipart/form-data upload');
  }

  const fields: Record<string, string> = {};
  const files: Record<string, UploadedFile[]> = {};
  for (const [name, value] of form.entries()) {
    if (typeof value === 'string') {
      fields[name] = value;
      continue;
    }
    if (name !== spec.field) continue;
    if (!spec.mimes.includes(value.type)) {
      if (spec.rejectMessage) throw unsupportedMediaType(spec.rejectMessage);
      continue; // ignored, like multer's `cb(null, false)`
    }
    if (value.size > spec.maxBytes) throw payloadTooLarge('File is too large');
    const buffer = Buffer.from(await value.arrayBuffer());
    (files[name] ??= []).push({ fieldname: name, originalname: value.name, mimetype: value.type, size: buffer.length, buffer });
  }
  return { fields, files };
}
