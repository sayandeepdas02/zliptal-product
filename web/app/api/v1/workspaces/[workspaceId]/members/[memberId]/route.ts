import { role, route } from '@/server/api';
import { workspaceController } from '@/server/controllers/workspace.controller';
import { updateMemberRoleSchema } from '@/lib/shared';

export const DELETE = route({ auth: 'workspace', guards: [role('admin')] }, workspaceController.removeMember);
export const PATCH = route({ auth: 'workspace', guards: [role('admin')], body: updateMemberRoleSchema }, workspaceController.updateMemberRole);
