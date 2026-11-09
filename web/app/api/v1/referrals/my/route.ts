import { feature, plan, route } from '@/server/api';
import { referralController } from '@/server/controllers/referral.controller';

export const GET = route({ auth: 'workspace', guards: ['subscription', feature('REFERRALS'), plan('REFERRALS')] }, referralController.listMine);
