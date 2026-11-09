import { route } from '@/server/api';
import { authController } from '@/server/controllers/auth.controller';
import { updateProfileSchema } from '@/lib/shared';

export const PATCH = route({ auth: 'user', body: updateProfileSchema }, authController.updateProfile);
