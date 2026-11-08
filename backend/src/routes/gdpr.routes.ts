import { Router } from 'express';
import { authenticate, resolveWorkspace, requireWorkspace, requireRole, requireActiveSubscription } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { gdprController } from '../controllers/gdpr.controller';
import { createGdprRequestSchema } from '../../../web/lib/shared';

export const gdprRouter = Router();

const guard = [authenticate, resolveWorkspace, requireWorkspace, requireRole('admin'), requireActiveSubscription] as const;

gdprRouter.post(
  '/candidates/:candidateId/gdpr-requests',
  ...guard,
  validateBody(createGdprRequestSchema),
  gdprController.create,
);

gdprRouter.get('/gdpr-requests', ...guard, gdprController.list);
