import { limit, role, route } from '@/server/api';
import { jobController } from '@/server/controllers/job.controller';
import { generateJdSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', guards: ['subscription', role('recruiter'), limit('ai')], body: generateJdSchema }, jobController.generateDescription);
