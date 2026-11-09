import { route } from '@/server/api';
import { workspaceController } from '@/server/controllers/workspace.controller';
import { onboardingSchema } from '@/lib/shared';

export const POST = route({ auth: 'user', body: onboardingSchema }, workspaceController.onboard);
