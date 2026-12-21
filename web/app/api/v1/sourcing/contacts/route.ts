import { feature, plan, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';
import { sourcingContactListQuerySchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', apiKey: 'read', guards: ['sourcingAccess'], query: sourcingContactListQuerySchema }, sourcingController.listContacts);
