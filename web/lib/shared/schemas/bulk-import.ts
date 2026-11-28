import { z } from 'zod';

/** Maps a detected CSV header -> target field name (or null to ignore the column). */
export const bulkImportColumnMappingSchema = z
  .record(z.string(), z.string().nullable())
  .superRefine((mapping, ctx) => {
    const seen = new Map<string, string>();
    for (const [header, target] of Object.entries(mapping)) {
      if (target === null) continue;
      const prev = seen.get(target);
      if (prev) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [header], message: `"${target}" is already mapped from "${prev}"` });
      } else {
        seen.set(target, header);
      }
    }
  });
export type BulkImportColumnMapping = z.infer<typeof bulkImportColumnMappingSchema>;

/** What a CSV column can be mapped to. The server validates rows against these, and the import screen reads them. */
export type BulkImportField = { key: string; label: string; required: boolean; hint?: string };

export const BULK_IMPORT_FIELDS: Record<'candidate' | 'job', BulkImportField[]> = {
  candidate: [
    { key: 'name', label: 'Full name', required: true },
    { key: 'email', label: 'Email', required: true },
    { key: 'phone', label: 'Phone', required: false },
    { key: 'location', label: 'Location', required: false },
    { key: 'currentSalary', label: 'Current salary', required: false, hint: 'A number' },
    { key: 'expectedSalary', label: 'Expected salary', required: false, hint: 'A number' },
    { key: 'linkedinUrl', label: 'LinkedIn URL', required: false },
  ],
  job: [
    { key: 'title', label: 'Job title', required: true },
    { key: 'employmentType', label: 'Employment type', required: true, hint: 'FULL_TIME, PART_TIME, CONTRACT, INTERNSHIP or TEMPORARY' },
    { key: 'workMode', label: 'Work mode', required: true, hint: 'REMOTE, HYBRID or ONSITE' },
    { key: 'openings', label: 'Openings', required: true, hint: 'A number, 1 or more' },
    { key: 'location', label: 'Location', required: false },
    { key: 'description', label: 'Description', required: false },
  ],
};

export type BulkImportDto = {
  id: string;
  entityType: 'candidate' | 'job';
  status: 'UPLOADED' | 'VALIDATING' | 'VALIDATED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  /** The job candidates are added to (candidate imports only). */
  jobId: string | null;
  fileName: string;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  processedRows: number;
  succeededRows: number;
  failedRows: number;
  /** The first 200 problems found while validating. */
  rowErrors: { rowIndex: number; errors: string[] }[];
  hasErrorReport: boolean;
  error: string | null;
  createdAt: string;
};

export type BulkImportUploadDto = { bulkImport: BulkImportDto; headers: string[] };
