import { limit, route } from '@/server/api';
import { authController } from '@/server/controllers/auth.controller';

export const POST = route({ guards: [limit('auth')] }, authController.createTestToken);
