import { route } from '@/server/api';
import { workspaceInviteController } from '@/server/controllers/workspace.controller';

export const POST = route({ auth: 'user' }, workspaceInviteController.accept);
