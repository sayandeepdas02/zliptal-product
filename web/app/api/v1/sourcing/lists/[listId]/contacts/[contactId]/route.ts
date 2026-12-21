import { feature, plan, role, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';

export const DELETE = route({ auth: 'workspace', apiKey: 'sourcing:use', guards: ['sourcingAccess', role('recruiter')] }, sourcingController.removeFromList);
