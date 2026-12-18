import { route } from '@/server/api';
import { companyController } from '@/server/controllers/company.controller';
import { updateCompanySchema } from '@/lib/shared';

// The company's public identity belongs to the account: any member can read it, only the account admin (owner) can change it.
export const GET = route({ auth: 'workspace' }, companyController.get);
export const PATCH = route({ auth: 'workspace', guards: ['accountOwner'], body: updateCompanySchema }, companyController.update);
