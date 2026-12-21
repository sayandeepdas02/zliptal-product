import { feature, plan, role, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';
import { createListSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', apiKey: 'read', guards: ['sourcingAccess'] }, sourcingController.listLists);
export const POST = route({ auth: 'workspace', apiKey: 'sourcing:use', guards: ['sourcingAccess', role('recruiter')], body: createListSchema }, sourcingController.createList);
