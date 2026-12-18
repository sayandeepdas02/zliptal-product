import type { HandlerContext } from '../api';
import { companyService } from '../services/company.service';
import type { UpdateCompanyInput } from '../../lib/shared';
import { badRequest } from '../utils/errors';

export const companyController = {
  get: async (c: HandlerContext) => companyService.get(c.auth.workspaceId!, c.auth.user.id),

  update: async (c: HandlerContext) => companyService.update(c.auth.workspaceId!, c.auth.user.id, c.body as UpdateCompanyInput),

  uploadLogo: async (c: HandlerContext) => {
    const file = c.files.logo?.[0];
    if (!file) throw badRequest('No image uploaded');
    return companyService.uploadLogo(c.auth.workspaceId!, c.auth.user.id, {
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
    });
  },
};
