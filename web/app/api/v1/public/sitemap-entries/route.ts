import { corsPreflight, route } from '@/server/api';
import { careersController } from '@/server/controllers/careers.controller';

export const GET = route({ cors: 'public' }, careersController.publicSitemapEntries);
export const OPTIONS = corsPreflight;
