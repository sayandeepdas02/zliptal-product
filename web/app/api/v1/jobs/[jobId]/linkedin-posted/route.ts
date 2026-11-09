import { role, route } from '@/server/api';
import { jobController } from '@/server/controllers/job.controller';
import { setLinkedInPostedSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', guards: ['subscription', 'jobAccess', role('recruiter')], body: setLinkedInPostedSchema }, jobController.setLinkedInPosted);
