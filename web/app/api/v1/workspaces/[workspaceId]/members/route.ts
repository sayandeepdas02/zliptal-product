import { route } from '@/server/api';
import { workspaceController } from '@/server/controllers/workspace.controller';

export const GET = route({ auth: 'workspace' }, workspaceController.listMembers);
