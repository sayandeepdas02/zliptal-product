import { corsPreflight, route } from '@/server/api';
import { careersController } from '@/server/controllers/careers.controller';

export const GET = route({ cors: 'public' }, careersController.publicGet);
export const OPTIONS = corsPreflight;
