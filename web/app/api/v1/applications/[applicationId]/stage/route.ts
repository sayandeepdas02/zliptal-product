import { role, route } from '@/server/api';
import { applicationController } from '@/server/controllers/application.controller';
import { stageChangeSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess', role('recruiter')], body: stageChangeSchema }, applicationController.moveStage);
