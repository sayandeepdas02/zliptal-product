import { route } from '@/server/api';
import { workspaceController } from '@/server/controllers/workspace.controller';
import { createWorkspaceSchema } from '@/lib/shared';

export const GET = route({ auth: 'user' }, workspaceController.list);
export const POST = route({ auth: 'user', body: createWorkspaceSchema }, workspaceController.create);
