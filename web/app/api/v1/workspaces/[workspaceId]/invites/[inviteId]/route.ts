import { role, route } from '@/server/api';
import { workspaceInviteController } from '@/server/controllers/workspace.controller';

export const DELETE = route({ auth: 'workspace', guards: [role('admin')] }, workspaceInviteController.revoke);
