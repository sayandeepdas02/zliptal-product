import { limit, route } from '@/server/api';
import { companyController } from '@/server/controllers/company.controller';

export const POST = route({ auth: 'workspace', guards: ['accountOwner', limit('upload')], upload: 'logoUpload' }, companyController.uploadLogo);
