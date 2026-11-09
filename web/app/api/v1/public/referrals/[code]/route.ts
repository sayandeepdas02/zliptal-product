import { corsPreflight, route } from '@/server/api';
import { referralController } from '@/server/controllers/referral.controller';

export const GET = route({ cors: 'public' }, referralController.resolvePublic);
export const OPTIONS = corsPreflight;
