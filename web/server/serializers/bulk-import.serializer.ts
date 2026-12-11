import type { BulkImportDto } from '../../lib/shared';

export function toBulkImportDto(b: any): BulkImportDto {
  return {
    id: String(b._id),
    entityType: b.entityType,
    status: b.status,
    jobId: b.jobId ? String(b.jobId) : null,
    fileName: b.fileRef?.fileName ?? '',
    totalRows: b.totalRows ?? 0,
    validRows: b.validRows ?? 0,
    invalidRows: b.invalidRows ?? 0,
    processedRows: b.processedRows ?? 0,
    succeededRows: b.succeededRows ?? 0,
    failedRows: b.failedRows ?? 0,
    rowErrors: (b.rowErrors ?? []).map((r: any) => ({ rowIndex: r.rowIndex, errors: [...r.errors] })),
    hasErrorReport: Boolean(b.errorReportFileRef?.storageKey),
    error: b.error ?? null,
    createdAt: new Date(b.createdAt).toISOString(),
  };
}
