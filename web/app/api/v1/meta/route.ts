import { route } from '@/server/api';
import { metaController } from '@/server/controllers/meta.controller';

export const GET = route({}, metaController.get);
