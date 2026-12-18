import type { HandlerContext } from '../api';
import { careersService } from '../services/careers.service';
import { careersSlugSchema, setCareersSlugSchema, type UpdateCareersInput } from '../../lib/shared';
import { badRequest } from '../utils/errors';

export const careersController = {
  get: async (c: HandlerContext) => {
    return (await careersService.getForWorkspace(c.auth.workspaceId!));
  },

  update: async (c: HandlerContext) => {
    const page = await careersService.update(c.auth.workspaceId!, c.auth.user.id, c.body as UpdateCareersInput);
    return (page);
  },

  slugAvailable: async (c: HandlerContext) => {
    const parsed = careersSlugSchema.safeParse(String(c.query.slug ?? ''));
    if (!parsed.success) {
      return ({ available: false, reason: parsed.error.issues[0]?.message ?? 'Invalid URL' });
    }
    const result = await careersService.checkSlug(c.auth.workspaceId!, c.auth.user.id, parsed.data);
    return (result);
  },

  setSlug: async (c: HandlerContext) => {
    const body = setCareersSlugSchema.parse(c.body);
    return (await careersService.setSlug(c.auth.workspaceId!, c.auth.user.id, body.slug));
  },

  uploadAvatar: async (c: HandlerContext) => {
    const file = c.files.avatar?.[0];
    if (!file) throw badRequest('No file uploaded');
    return (await careersService.uploadAvatar(c.auth.workspaceId!, file));
  },

  uploadCoverImage: async (c: HandlerContext) => {
    const file = c.files.coverImage?.[0];
    if (!file) throw badRequest('No image file provided');
    return (await careersService.uploadCoverImage(c.auth.workspaceId!, {
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
    }));
  },

  generatePreview: async (c: HandlerContext) => {
    return (await careersService.generatePreviewToken(c.auth.workspaceId!));
  },

  // ---- public ----
  publicGet: async (c: HandlerContext) => {
    const previewToken = typeof c.query.preview === 'string' ? c.query.preview : undefined;
    return (await careersService.getPublicCareers(c.params.slug, previewToken));
  },

  publicJobs: async (c: HandlerContext) => {
    const data = await careersService.getPublicCareers(c.params.slug);
    return ({ company: data.company, heading: data.jobs.heading, openings: data.openings, accentColor: data.accentColor });
  },

  publicSitemapEntries: async (c: HandlerContext) => {
    return (await careersService.getSitemapEntries());
  },
};
