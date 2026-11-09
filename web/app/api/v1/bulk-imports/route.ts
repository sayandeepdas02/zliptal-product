import { limit, role, route } from '@/server/api';
import { bulkImportController } from '@/server/controllers/bulk-import.controller';

export const GET = route({ auth: 'workspace', guards: [role('recruiter'), 'subscription'] }, bulkImportController.list);
export const POST = route({ auth: 'workspace', guards: [role('recruiter'), 'subscription', limit('upload')], upload: 'bulkImportUpload' }, bulkImportController.create);
