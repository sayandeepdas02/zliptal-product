import { feature, role, route } from '@/server/api';
import { offerController } from '@/server/controllers/offer.controller';

export const POST = route({ auth: 'workspace', guards: ['subscription', feature('OFFER_MANAGEMENT'), role('recruiter')] }, offerController.send);
