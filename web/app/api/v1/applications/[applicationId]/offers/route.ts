import { feature, role, route } from '@/server/api';
import { offerController } from '@/server/controllers/offer.controller';
import { createOfferSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess', feature('OFFER_MANAGEMENT'), role('recruiter')] }, offerController.listForApplication);
export const POST = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess', feature('OFFER_MANAGEMENT'), role('recruiter')], body: createOfferSchema }, offerController.create);
