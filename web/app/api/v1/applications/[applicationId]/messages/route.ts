import { role, route } from '@/server/api';
import { messageController } from '@/server/controllers/message.controller';
import { sendMessageSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess'] }, messageController.list);
export const POST = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess', role('recruiter')], body: sendMessageSchema }, messageController.send);
