import { route } from '@/server/api';
import { applicationController } from '@/server/controllers/application.controller';

export const GET = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess'] }, applicationController.getAnswerFileUrl);
