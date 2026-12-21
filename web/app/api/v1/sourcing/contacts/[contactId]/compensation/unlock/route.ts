import { feature, limit, plan, role, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';

export const POST = route({ auth: 'workspace', apiKey: 'sourcing:use', guards: ['sourcingAccess', role('recruiter'), limit('ai')] }, sourcingController.unlockCompensation);
