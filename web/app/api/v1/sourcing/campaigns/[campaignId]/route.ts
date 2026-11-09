import { feature, plan, role, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';
import { updateCampaignSchema } from '@/lib/shared';

export const DELETE = route({ auth: 'workspace', guards: ['subscription', feature('TALENT_SOURCING'), plan('TALENT_SOURCING'), role('recruiter')] }, sourcingController.deleteCampaign);
export const GET = route({ auth: 'workspace', guards: ['subscription', feature('TALENT_SOURCING'), plan('TALENT_SOURCING')] }, sourcingController.getCampaign);
export const PATCH = route({ auth: 'workspace', guards: ['subscription', feature('TALENT_SOURCING'), plan('TALENT_SOURCING'), role('recruiter')], body: updateCampaignSchema }, sourcingController.updateCampaign);
