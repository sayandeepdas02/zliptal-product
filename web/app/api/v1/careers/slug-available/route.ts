import { route } from '@/server/api';
import { careersController } from '@/server/controllers/careers.controller';

export const GET = route({ auth: 'workspace', guards: ['subscription', 'accountOwner'] }, careersController.slugAvailable);
