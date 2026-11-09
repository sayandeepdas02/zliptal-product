import { feature, plan, role, route } from '@/server/api';
import { referralController } from '@/server/controllers/referral.controller';

export const GET = route({ auth: 'workspace', guards: ['subscription', feature('REFERRALS'), plan('REFERRALS'), role('admin')] }, referralController.listForWorkspace);
