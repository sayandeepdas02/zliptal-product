import { feature, plan, role, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';
import { sendCampaignSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', apiKey: 'outreach:send', guards: ['subscription', feature('TALENT_SOURCING'), plan('TALENT_SOURCING'), role('recruiter')], body: sendCampaignSchema }, sourcingController.sendCampaign);
