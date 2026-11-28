import { feature, role, route } from '@/server/api';
import { offerController } from '@/server/controllers/offer.controller';
import { updateOfferSchema } from '@/lib/shared';

export const PATCH = route({ auth: 'workspace', guards: ['subscription', feature('OFFER_MANAGEMENT'), role('recruiter')], body: updateOfferSchema }, offerController.update);
