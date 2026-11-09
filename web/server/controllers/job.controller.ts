import { screeningService } from '../services/screening.service';
import type { HandlerContext } from '../api';
import { created } from '../api';
import { jobService } from '../services/job.service';
import type {
  CreateJobInput,
  UpdateJobInput,
  UpdateJobAccessInput,
  GenerateJdInput,
  JobListQuery,
  JobStatusInput,
  UpsertPipelineStagesInput,
  SetLinkedInPostedInput,
} from '../../lib/shared';

export const jobController = {
  create: async (c: HandlerContext) => {
    const job = await jobService.create(c.auth.workspaceId!, c.auth.user.id, c.body as CreateJobInput);
    return created(job);
  },

  list: async (c: HandlerContext) => {
    const jobs = await jobService.list(c.auth.workspaceId!, c.query as unknown as JobListQuery, c.auth);
    return (jobs);
  },

  get: async (c: HandlerContext) => {
    const job = await jobService.get(c.auth.workspaceId!, c.params.jobId);
    return (job);
  },

  update: async (c: HandlerContext) => {
    const job = await jobService.update(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.params.jobId,
      c.body as UpdateJobInput,
    );
    return (job);
  },

  publish: async (c: HandlerContext) => {
    const job = await jobService.publish(c.auth.workspaceId!, c.auth.user.id, c.params.jobId);
    return (job);
  },

  setStatus: async (c: HandlerContext) => {
    const job = await jobService.setStatus(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.params.jobId,
      (c.body as JobStatusInput).status,
    );
    return (job);
  },

  screenPendingCount: async (c: HandlerContext) => {
    return ({ pending: await screeningService.pendingCount(c.auth.workspaceId!, c.params.jobId) });
  },

  screenPending: async (c: HandlerContext) => {
    return (await screeningService.screenPending(c.auth.workspaceId!, c.params.jobId, c.auth.user.id));
  },

  generateDescription: async (c: HandlerContext) => {
    const result = await jobService.generateDescription(c.auth.workspaceId!, c.body as GenerateJdInput, c.auth.user.id);
    return (result);
  },

  clone: async (c: HandlerContext) => {
    const job = await jobService.clone(c.auth.workspaceId!, c.params.jobId, c.auth.user.id);
    return created(job);
  },

  getStages: async (c: HandlerContext) => {
    const stages = await jobService.getStages(c.auth.workspaceId!, c.params.jobId);
    return (stages);
  },

  updateStages: async (c: HandlerContext) => {
    const stages = await jobService.updateStages(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.params.jobId,
      (c.body as UpsertPipelineStagesInput).stages,
    );
    return (stages);
  },

  updateAccess: async (c: HandlerContext) => {
    const job = await jobService.updateAccess(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.params.jobId,
      c.body as UpdateJobAccessInput,
    );
    return (job);
  },

  setLinkedInPosted: async (c: HandlerContext) => {
    const job = await jobService.setLinkedInPosted(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.params.jobId,
      (c.body as SetLinkedInPostedInput).posted,
    );
    return (job);
  },
};
