import { role, route } from '@/server/api';
import { billingController } from '@/server/controllers/billing.controller';

export const GET = route({ auth: 'workspace', guards: [role('admin')] }, billingController.creditHistory);
