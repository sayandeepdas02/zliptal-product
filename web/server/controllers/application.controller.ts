import type { HandlerContext } from '../api';
import { candidateService } from '../services/candidate.service';
import { stageService } from '../services/stage.service';
import { screeningService } from '../services/screening.service';
import { ApplicationModel } from '../models/application.model';
import { isJobAccessible } from '../utils/job-access';
import type {
  StageChangeInput,
  RejectApplicationInput,
  BulkActionInput,
} from '../../lib/shared';

function actor(c: HandlerContext) {
  return { userId: c.auth.user.id, label: c.auth.user.name };
}

export const applicationController = {
  getDetail: async (c: HandlerContext) => {
    const detail = await candidateService.getApplicationDetail(
      c.auth.workspaceId!,
      c.params.applicationId,
    );
    return (detail);
  },

  getAnswerFileUrl: async (c: HandlerContext) => {
    const url = await candidateService.getAnswerFileUrl(
      c.auth.workspaceId!,
      c.params.applicationId,
      c.params.questionId,
      { disposition: (c.query.disposition === 'attachment' ? 'attachment' : 'inline'), originOverride: c.origin },
    );
    return ({ url });
  },

  getTimeline: async (c: HandlerContext) => {
    const timeline = await candidateService.getTimeline(c.auth.workspaceId!, c.params.applicationId);
    return (timeline);
  },

  moveStage: async (c: HandlerContext) => {
    const body = c.body as StageChangeInput;
    const app = await stageService.moveToStage(
      c.auth.workspaceId!,
      c.params.applicationId,
      body.stage,
      actor(c),
      { note: body.note },
    );
    return (app);
  },

  shortlist: async (c: HandlerContext) => {
    const app = await stageService.shortlist(c.auth.workspaceId!, c.params.applicationId, actor(c));
    return (app);
  },

  hire: async (c: HandlerContext) => {
    const app = await stageService.hire(c.auth.workspaceId!, c.params.applicationId, actor(c));
    return (app);
  },

  reject: async (c: HandlerContext) => {
    const app = await stageService.reject(
      c.auth.workspaceId!,
      c.params.applicationId,
      actor(c),
      c.body as RejectApplicationInput,
    );
    return (app);
  },

  rescreen: async (c: HandlerContext) => {
    await screeningService.retry(c.auth.workspaceId!, c.params.applicationId, c.auth.user.id);
    return ({ status: 'queued' });
  },

  bulkAction: async (c: HandlerContext) => {
    const workspaceId = c.auth.workspaceId!;
    const body = c.body as BulkActionInput;
    const act = actor(c);

    // Validate all IDs belong to this workspace, and skip any the actor can't
    // see under per-job access control (restricted job, actor not listed).
    const owned = await ApplicationModel.find({
      _id: { $in: body.applicationIds },
      workspaceId,
    }).select('_id jobRestrictedTo').lean();
    const ownedSet = new Set(
      owned.filter((a) => isJobAccessible(c.auth, a.jobRestrictedTo)).map((a) => String(a._id)),
    );

    const results = await Promise.allSettled(
      body.applicationIds
        .filter((id) => ownedSet.has(id))
        .map((id) => {
          if (body.action === 'move_stage') return stageService.moveToStage(workspaceId, id, body.stage, act);
          if (body.action === 'reject') return stageService.reject(workspaceId, id, act, { reason: body.reason, note: body.note });
          return Promise.reject(new Error(`Unknown bulk action: ${(body as any).action}`));
        }),
    );

    const succeeded = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected').length;
    const skipped = body.applicationIds.length - ownedSet.size;

    return ({ succeeded, failed, skipped });
  },
};
