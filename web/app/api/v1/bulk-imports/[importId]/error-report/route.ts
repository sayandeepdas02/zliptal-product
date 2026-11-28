import { plan, role, route } from '@/server/api';
import { bulkImportController } from '@/server/controllers/bulk-import.controller';

export const GET = route({ auth: 'workspace', guards: [role('recruiter'), 'subscription', plan('BULK_IMPORT')] }, bulkImportController.errorReport);
