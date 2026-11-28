import crypto from 'node:crypto';
import Papa from 'papaparse';
import { BULK_IMPORT_FIELDS, type BulkImportColumnMapping, type BulkImportEntityType } from '../../lib/shared';
import { jobRepository } from '../repositories/job.repository';
import { isJobAccessible } from '../utils/job-access';
import type { AuthContext } from '../types/auth-context';
import { bulkImportRepository } from '../repositories/bulk-import.repository';
import { getStorageProvider } from '../integrations';
import { jobQueue } from '../queue/job-queue';
import { badRequest, notFound } from '../utils/errors';

/** Target fields a row must map to before an import can be validated. Defined once in lib/shared with the labels the UI shows. */
const REQUIRED_TARGET_FIELDS: Record<BulkImportEntityType, string[]> = {
  candidate: BULK_IMPORT_FIELDS.candidate.filter((f) => f.required).map((f) => f.key),
  job: BULK_IMPORT_FIELDS.job.filter((f) => f.required).map((f) => f.key),
};

/** The mapping can be (re)submitted until processing starts; after that the import is fixed. */
const MAPPABLE_STATUSES = ['UPLOADED', 'VALIDATED', 'FAILED'];

interface UploadedFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

export const bulkImportService = {
  /** Upload the CSV, persist an UPLOADED record, and return the detected header row for the mapping UI. */
  async create(auth: AuthContext, entityType: BulkImportEntityType, file: UploadedFile, jobId?: string) {
    const workspaceId = auth.workspaceId!;
    const actorUserId = auth.user.id;
    // Candidate imports need a job to attach people to; the job must exist and be visible to the importer.
    if (entityType === 'candidate') {
      if (!jobId) throw badRequest('Choose the job these candidates are applying to');
      const job = await jobRepository.findInWorkspace(workspaceId, jobId);
      if (!job || !isJobAccessible(auth, job.restrictedTo)) throw notFound('Job not found');
    }
    const storage = getStorageProvider();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
    const key = `bulk-imports/${workspaceId}/${crypto.randomBytes(8).toString('hex')}-${safeName}`;
    const fileRef = await storage.upload({
      key,
      body: file.buffer,
      contentType: file.mimetype,
      fileName: file.originalname,
    });

    // Header row only — the mapping UI just needs the column names, not the whole file.
    const preview = Papa.parse<Record<string, string>>(file.buffer.toString('utf8'), {
      header: true,
      preview: 1,
      skipEmptyLines: true,
    });
    const headers = preview.meta.fields ?? [];
    if (!headers.length) throw badRequest('Could not detect any columns in this CSV file');

    const bulkImport = await bulkImportRepository.create({
      workspaceId,
      entityType,
      jobId: entityType === 'candidate' ? jobId : null,
      status: 'UPLOADED',
      fileRef: {
        storageKey: fileRef.storageKey,
        fileName: fileRef.fileName,
        fileSize: file.size,
        mimeType: file.mimetype,
      },
      createdBy: actorUserId,
    });

    return { bulkImport, headers };
  },

  /** Record the chosen CSV-header -> target-field mapping and kick off async validation. */
  async submitMapping(workspaceId: string, importId: string, columnMapping: BulkImportColumnMapping) {
    const bulkImport = await bulkImportRepository.findInWorkspace(workspaceId, importId);
    if (!bulkImport) throw notFound('Bulk import not found');
    if (!MAPPABLE_STATUSES.includes(bulkImport.status)) throw badRequest('This import can no longer be changed');

    const known = new Set(BULK_IMPORT_FIELDS[bulkImport.entityType as BulkImportEntityType].map((f) => f.key));
    const unknown = Object.values(columnMapping).filter((v): v is string => !!v && !known.has(v));
    if (unknown.length) throw badRequest(`Unknown field(s): ${unknown.join(', ')}`);

    const mappedTargets = new Set(Object.values(columnMapping).filter((v): v is string => !!v));
    const required = REQUIRED_TARGET_FIELDS[bulkImport.entityType as BulkImportEntityType];
    const missing = required.filter((field) => !mappedTargets.has(field));
    if (missing.length) {
      throw badRequest(`Column mapping is missing required field(s): ${missing.join(', ')}`);
    }

    const updated = await bulkImportRepository.update(importId, {
      columnMapping,
      status: 'VALIDATING',
    });
    await jobQueue.enqueue('VALIDATE_BULK_IMPORT', { importId });
    return updated;
  },

  /** Commit a VALIDATED import: flips it to PROCESSING and enqueues the row-by-row import job. */
  async commit(workspaceId: string, importId: string) {
    const bulkImport = await bulkImportRepository.findInWorkspace(workspaceId, importId);
    if (!bulkImport) throw notFound('Bulk import not found');
    if (bulkImport.status !== 'VALIDATED') {
      throw badRequest('This import must be validated before it can be processed');
    }

    const updated = await bulkImportRepository.update(importId, { status: 'PROCESSING' });
    await jobQueue.enqueue('PROCESS_BULK_IMPORT', { importId });
    return updated;
  },

  /** Polled by the frontend while validation/processing runs in the background. */
  async getStatus(workspaceId: string, importId: string) {
    const bulkImport = await bulkImportRepository.findInWorkspace(workspaceId, importId);
    if (!bulkImport) throw notFound('Bulk import not found');
    return bulkImport;
  },

  async list(workspaceId: string) {
    return bulkImportRepository.findByWorkspace(workspaceId);
  },

  /** A short-lived download link for the CSV of rows that failed, or null when there were none. */
  async errorReportUrl(workspaceId: string, importId: string): Promise<{ url: string } | null> {
    const bulkImport = await bulkImportRepository.findInWorkspace(workspaceId, importId);
    if (!bulkImport) throw notFound('Bulk import not found');
    const ref = bulkImport.errorReportFileRef;
    if (!ref?.storageKey) return null;
    const url = await getStorageProvider().createDownloadUrl({ storageKey: ref.storageKey, fileName: ref.fileName, mimeType: 'text/csv' }, 300, { disposition: 'attachment' });
    return { url };
  },
};
