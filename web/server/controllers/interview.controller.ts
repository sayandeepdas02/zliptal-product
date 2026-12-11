import type { HandlerContext } from '../api';
import { created, noContent } from '../api';
import { interviewService } from '../services/interview.service';
import type {
  CreateScorecardInput,
  ScheduleInterviewInput,
  SubmitFeedbackInput,
  UpdateInterviewInput,
  UpdateScorecardInput,
} from '../../lib/shared';

export const interviewController = {
  listScorecards: (c: HandlerContext) => interviewService.listScorecards(c.auth.workspaceId!),
  createScorecard: async (c: HandlerContext) =>
    created(await interviewService.createScorecard(c.auth.workspaceId!, c.auth.user.id, c.body as CreateScorecardInput)),
  updateScorecard: (c: HandlerContext) =>
    interviewService.updateScorecard(c.auth.workspaceId!, c.auth.user.id, c.params.scorecardId, c.body as UpdateScorecardInput),
  removeScorecard: async (c: HandlerContext) => {
    await interviewService.removeScorecard(c.auth.workspaceId!, c.auth.user.id, c.params.scorecardId);
    return noContent();
  },

  listForApplication: (c: HandlerContext) => interviewService.listForApplication(c.auth.workspaceId!, c.params.applicationId),
  schedule: async (c: HandlerContext) =>
    created(await interviewService.schedule(c.auth, c.params.applicationId, c.body as ScheduleInterviewInput)),
  update: (c: HandlerContext) => interviewService.update(c.auth, c.params.interviewId, c.body as UpdateInterviewInput),
  listMine: (c: HandlerContext) => interviewService.listMine(c.auth),

  submitFeedback: async (c: HandlerContext) =>
    created(await interviewService.submitFeedback(c.auth, c.params.interviewId, c.body as SubmitFeedbackInput)),
  feedbackForApplication: (c: HandlerContext) => interviewService.feedbackForApplication(c.auth, c.params.applicationId),
};
