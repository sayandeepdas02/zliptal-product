import { feature, limit, plan, role, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';
import { sourcingParseInputSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', guards: ['subscription', feature('TALENT_SOURCING'), plan('TALENT_SOURCING'), role('recruiter'), limit('ai')], body: sourcingParseInputSchema }, sourcingController.parse);
