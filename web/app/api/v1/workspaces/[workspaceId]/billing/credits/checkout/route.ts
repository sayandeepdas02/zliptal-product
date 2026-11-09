import { role, route } from '@/server/api';
import { billingController } from '@/server/controllers/billing.controller';
import { createCreditPackCheckoutSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', guards: [role('admin'), 'accountOwner'], body: createCreditPackCheckoutSchema }, billingController.createCreditPackCheckout);
