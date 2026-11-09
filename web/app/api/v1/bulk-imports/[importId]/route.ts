import { role, route } from '@/server/api';
import { bulkImportController } from '@/server/controllers/bulk-import.controller';

export const GET = route({ auth: 'workspace', guards: [role('recruiter'), 'subscription'] }, bulkImportController.getStatus);
