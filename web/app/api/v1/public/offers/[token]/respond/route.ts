import { limit, route } from '@/server/api';
import { offerController } from '@/server/controllers/offer.controller';
import { offerDecisionSchema } from '@/lib/shared';

export const POST = route({ guards: [limit('publicApply')], body: offerDecisionSchema }, offerController.respond);
