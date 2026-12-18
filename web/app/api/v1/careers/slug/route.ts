import { role, route } from '@/server/api';
import { careersController } from '@/server/controllers/careers.controller';

// The careers URL is the company's, so only the account admin (owner) can change it.
export const POST = route({ auth: 'workspace', guards: ['subscription', role('recruiter'), 'accountOwner'] }, careersController.setSlug);
