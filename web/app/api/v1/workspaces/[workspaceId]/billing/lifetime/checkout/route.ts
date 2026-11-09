import { role, route } from '@/server/api';
import { billingController } from '@/server/controllers/billing.controller';

export const POST = route({ auth: 'workspace', guards: [role('owner'), 'accountOwner'] }, billingController.createLifetimeCheckout);
