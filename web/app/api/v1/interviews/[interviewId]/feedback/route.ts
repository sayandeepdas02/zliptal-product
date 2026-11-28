import { route } from '@/server/api';
import { interviewController } from '@/server/controllers/interview.controller';
import { submitFeedbackSchema } from '@/lib/shared';

// No role floor: an assigned interviewer (even a viewer-role collaborator) may submit; the service enforces assignment.
export const POST = route({ auth: 'workspace', guards: ['subscription'], body: submitFeedbackSchema }, interviewController.submitFeedback);
