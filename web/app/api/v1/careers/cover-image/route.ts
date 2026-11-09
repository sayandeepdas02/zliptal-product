import { role, route } from '@/server/api';
import { careersController } from '@/server/controllers/careers.controller';

export const POST = route({ auth: 'workspace', guards: ['subscription', role('recruiter')], upload: 'coverImageUpload' }, careersController.uploadCoverImage);
