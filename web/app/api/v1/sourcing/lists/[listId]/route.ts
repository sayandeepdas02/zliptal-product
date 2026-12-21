import { feature, plan, role, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';
import { updateListSchema } from '@/lib/shared';

export const DELETE = route({ auth: 'workspace', apiKey: 'sourcing:use', guards: ['sourcingAccess', role('recruiter')] }, sourcingController.deleteList);
export const GET = route({ auth: 'workspace', apiKey: 'read', guards: ['sourcingAccess'] }, sourcingController.getList);
export const PATCH = route({ auth: 'workspace', apiKey: 'sourcing:use', guards: ['sourcingAccess', role('recruiter')], body: updateListSchema }, sourcingController.updateList);
