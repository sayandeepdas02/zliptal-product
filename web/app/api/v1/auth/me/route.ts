import { route } from '@/server/api';
import { authController } from '@/server/controllers/auth.controller';

export const GET = route({ auth: 'user' }, authController.me);
