import { feature, plan, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';

export const GET = route({ auth: 'workspace', apiKey: 'read', guards: ['sourcingAccess'] }, sourcingController.getCompensation);
