import { feature, plan, role, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';
import { convertContactSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', apiKey: 'pipeline:write', guards: ['subscription', feature('TALENT_SOURCING'), plan('TALENT_SOURCING'), role('recruiter')], body: convertContactSchema }, sourcingController.convertContact);
