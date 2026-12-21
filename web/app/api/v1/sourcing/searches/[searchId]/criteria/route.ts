import { feature, limit, plan, role, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';
import { updateSearchCriteriaSchema } from '@/lib/shared';

export const PATCH = route({ auth: 'workspace', apiKey: 'sourcing:use', guards: ['sourcingAccess', role('recruiter'), limit('ai')], body: updateSearchCriteriaSchema }, sourcingController.updateCriteria);
