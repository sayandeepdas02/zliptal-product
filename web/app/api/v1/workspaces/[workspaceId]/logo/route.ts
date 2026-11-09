import { limit, role, route } from '@/server/api';
import { workspaceController } from '@/server/controllers/workspace.controller';

export const POST = route({ auth: 'workspace', guards: [role('admin'), limit('upload')], upload: 'logoUpload' }, workspaceController.uploadLogo);
