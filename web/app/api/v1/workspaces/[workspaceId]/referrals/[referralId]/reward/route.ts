import { feature, plan, role, route } from '@/server/api';
import { referralController } from '@/server/controllers/referral.controller';
import { updateReferralRewardSchema } from '@/lib/shared';

export const PATCH = route({ auth: 'workspace', guards: ['subscription', feature('REFERRALS'), plan('REFERRALS'), role('admin')], body: updateReferralRewardSchema }, referralController.updateReward);
