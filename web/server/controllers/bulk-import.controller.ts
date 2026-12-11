import type { HandlerContext } from '../api';
import { created } from '../api';
import { toBulkImportDto } from '../serializers/bulk-import.serializer';
import { bulkImportService } from '../services/bulk-import.service';
import { badRequest } from '../utils/errors';
import { BULK_IMPORT_ENTITY_TYPES } from '../../lib/shared';
import type { BulkImportColumnMapping, BulkImportEntityType } from '../../lib/shared';

function assertEntityType(value: unknown): BulkImportEntityType {
  if (typeof value !== 'string' || !(BULK_IMPORT_ENTITY_TYPES as readonly string[]).includes(value)) {
    throw badRequest(`entityType must be one of: ${BULK_IMPORT_ENTITY_TYPES.join(', ')}`);
  }
  return value as BulkImportEntityType;
}

export const bulkImportController = {
  create: async (c: HandlerContext) => {
    const file = c.files.file?.[0];
    if (!file) throw badRequest('No CSV file uploaded');
    const entityType = assertEntityType(c.body?.entityType);

    const { bulkImport, headers } = await bulkImportService.create(
      c.auth,
      entityType,
      { buffer: file.buffer, originalname: file.originalname, mimetype: file.mimetype, size: file.size },
      typeof c.body?.jobId === 'string' ? c.body.jobId : undefined,
    );
    return created({ bulkImport: toBulkImportDto(bulkImport.toObject()), headers });
  },

  submitMapping: async (c: HandlerContext) => {
    const columnMapping = c.body as BulkImportColumnMapping;
    const bulkImport = await bulkImportService.submitMapping(
      c.auth.workspaceId!,
      c.params.importId,
      columnMapping,
    );
    return toBulkImportDto(bulkImport!.toObject());
  },

  commit: async (c: HandlerContext) => {
    const bulkImport = await bulkImportService.commit(c.auth.workspaceId!, c.params.importId);
    return toBulkImportDto(bulkImport!.toObject());
  },

  getStatus: async (c: HandlerContext) => {
    const bulkImport = await bulkImportService.getStatus(c.auth.workspaceId!, c.params.importId);
    return toBulkImportDto(bulkImport.toObject());
  },

  list: async (c: HandlerContext) => {
    const imports = await bulkImportService.list(c.auth.workspaceId!);
    return imports.map((i) => toBulkImportDto(i.toObject()));
  },

  errorReport: async (c: HandlerContext) => {
    return (await bulkImportService.errorReportUrl(c.auth.workspaceId!, c.params.importId)) ?? { url: null };
  },
};
