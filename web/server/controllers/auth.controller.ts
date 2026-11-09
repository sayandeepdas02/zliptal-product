import { z } from 'zod';
import type { HandlerContext } from '../api';
import { authService } from '../services/auth.service';
import { mintTestToken } from '../auth';
import { config } from '../config/env';
import { notFound } from '../utils/errors';
import type { UpdateProfileInput } from '../../lib/shared';

export const authController = {
  me: async (c: HandlerContext) => {
    const session = await authService.buildSession(c.auth.user.id);
    return (session);
  },

  updateProfile: async (c: HandlerContext) => {
    const user = await authService.updateProfile(c.auth.user.id, c.body as UpdateProfileInput);
    return (user);
  },

  /** Dev-only: mint a signed test token so local/E2E can auth without Supabase. */
  createTestToken: async (c: HandlerContext) => {
    if (!config.auth.allowTestTokens) throw notFound('Not found');
    const body = z
      .object({ email: z.string().email(), name: z.string().optional() })
      .parse(c.body);
    const token = mintTestToken({
      sub: `test:${body.email.toLowerCase()}`,
      email: body.email.toLowerCase(),
      name: body.name,
    });
    return ({ token });
  },
};
