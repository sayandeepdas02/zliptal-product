import { feature, plan, route } from '@/server/api';
import { referralController } from '@/server/controllers/referral.controller';
import { createReferralSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', guards: ['subscription', feature('REFERRALS'), plan('REFERRALS')], body: createReferralSchema }, referralController.create);
