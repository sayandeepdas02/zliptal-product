import { role, route } from '@/server/api';
import { workspaceController } from '@/server/controllers/workspace.controller';
import { updateWorkspaceSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace' }, workspaceController.get);
export const PATCH = route({ auth: 'workspace', guards: [role('admin')], body: updateWorkspaceSchema }, workspaceController.update);
