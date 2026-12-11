import { plan, role, route } from '@/server/api';
import { bulkImportController } from '@/server/controllers/bulk-import.controller';
import { bulkImportColumnMappingSchema } from '@/lib/shared';

export const PATCH = route({ auth: 'workspace', guards: [role('recruiter'), 'subscription', plan('BULK_IMPORT')], body: bulkImportColumnMappingSchema }, bulkImportController.submitMapping);
