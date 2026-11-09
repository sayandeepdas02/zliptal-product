import { route } from '@/server/api';
import { billingController } from '@/server/controllers/billing.controller';

export const GET = route({ auth: 'workspace' }, billingController.getCredits);
