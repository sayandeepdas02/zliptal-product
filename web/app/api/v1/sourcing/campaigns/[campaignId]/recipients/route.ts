import { feature, plan, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';

export const GET = route({ auth: 'workspace', apiKey: 'read', guards: ['subscription', feature('TALENT_SOURCING'), plan('TALENT_SOURCING')] }, sourcingController.listRecipients);
