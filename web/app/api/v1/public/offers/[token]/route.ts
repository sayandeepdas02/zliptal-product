import { corsPreflight, route } from '@/server/api';
import { offerController } from '@/server/controllers/offer.controller';

export const GET = route({ cors: 'public' }, offerController.getByToken);
export const OPTIONS = corsPreflight;
