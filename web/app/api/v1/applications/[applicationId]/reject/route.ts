import { role, route } from '@/server/api';
import { applicationController } from '@/server/controllers/application.controller';
import { rejectApplicationSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess', role('recruiter')], body: rejectApplicationSchema }, applicationController.reject);
