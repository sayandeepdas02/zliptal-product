import { limit, role, route } from '@/server/api';
import { careersController } from '@/server/controllers/careers.controller';

export const POST = route({ auth: 'workspace', guards: ['subscription', role('recruiter'), limit('upload')], upload: 'avatarUpload' }, careersController.uploadAvatar);
