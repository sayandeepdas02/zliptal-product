import { feature, plan, role, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';
import { createCampaignSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', apiKey: 'read', guards: ['subscription', feature('TALENT_SOURCING'), plan('TALENT_SOURCING')] }, sourcingController.listCampaigns);
export const POST = route({ auth: 'workspace', apiKey: 'outreach:send', guards: ['subscription', feature('TALENT_SOURCING'), plan('TALENT_SOURCING'), role('recruiter')], body: createCampaignSchema }, sourcingController.createCampaign);
