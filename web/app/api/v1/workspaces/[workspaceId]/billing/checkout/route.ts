import { role, route } from '@/server/api';
import { billingController } from '@/server/controllers/billing.controller';
import { createCheckoutSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', guards: [role('owner'), 'accountOwner'], body: createCheckoutSchema }, billingController.createCheckout);
