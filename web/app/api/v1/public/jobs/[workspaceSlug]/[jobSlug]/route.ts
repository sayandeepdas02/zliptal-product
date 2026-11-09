import { corsPreflight, route } from '@/server/api';
import { publicController } from '@/server/controllers/public.controller';

export const GET = route({ cors: 'public' }, publicController.getJob);
export const OPTIONS = corsPreflight;
