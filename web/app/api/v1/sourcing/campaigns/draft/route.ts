import { feature, limit, plan, role, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';
import { draftCampaignSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', apiKey: 'outreach:send', guards: ['subscription', feature('TALENT_SOURCING'), plan('TALENT_SOURCING'), role('recruiter'), limit('ai')], body: draftCampaignSchema }, sourcingController.draftEmail);
