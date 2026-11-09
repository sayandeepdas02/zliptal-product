import { corsPreflight, route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';

export const GET = route({ cors: 'public' }, sourcingController.unsubscribe);
export const OPTIONS = corsPreflight;
