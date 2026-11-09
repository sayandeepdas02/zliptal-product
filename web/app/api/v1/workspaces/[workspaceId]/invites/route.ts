import { role, route } from '@/server/api';
import { workspaceInviteController } from '@/server/controllers/workspace.controller';
import { inviteMemberSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace' }, workspaceInviteController.list);
export const POST = route({ auth: 'workspace', guards: [role('admin')], body: inviteMemberSchema }, workspaceInviteController.create);
