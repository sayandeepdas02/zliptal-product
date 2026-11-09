import { role, route } from '@/server/api';
import { bulkImportController } from '@/server/controllers/bulk-import.controller';

export const POST = route({ auth: 'workspace', guards: [role('recruiter'), 'subscription'] }, bulkImportController.commit);
