import type { HandlerContext } from '../api';
import { analyticsService } from '../services/analytics.service';
import type { CohortComparisonQuery } from '../../lib/shared';

export const analyticsController = {
  get: async (c: HandlerContext) => {
    return (await analyticsService.compute(c.auth.workspaceId!, c.auth));
  },

  getForJob: async (c: HandlerContext) => {
    return (await analyticsService.computeForJob(c.auth.workspaceId!, c.params.jobId));
  },

  getCohortComparison: async (c: HandlerContext) => {
    const q = c.query as unknown as CohortComparisonQuery;
    return (await analyticsService.computeCohortComparison(c.auth.workspaceId!, c.auth, {
        aStart: q.aStart,
        aEnd: q.aEnd,
        bStart: q.bStart,
        bEnd: q.bEnd,
      }));
  },

  getLeaderboard: async (c: HandlerContext) => {
    return (await analyticsService.computeLeaderboard(c.auth.workspaceId!));
  },

  getFunnelBenchmark: async (c: HandlerContext) => {
    return (await analyticsService.computeFunnelBenchmark(c.auth.workspaceId!, c.params.jobId, c.auth));
  },

  getPipelineHealth: async (c: HandlerContext) => {
    return (await analyticsService.computePipelineHealth(c.auth.workspaceId!, c.auth));
  },

  getStageDwellTimes: async (c: HandlerContext) => {
    return (await analyticsService.computeStageDwellTimes(c.auth.workspaceId!, c.auth));
  },

  getOfferMetrics: async (c: HandlerContext) => {
    return (await analyticsService.computeOfferMetrics(c.auth.workspaceId!, c.auth));
  },

  getSourceQuality: async (c: HandlerContext) => {
    return (await analyticsService.computeSourceQuality(c.auth.workspaceId!, c.auth));
  },

  getRejectionDistribution: async (c: HandlerContext) => {
    return (await analyticsService.computeRejectionDistribution(c.auth.workspaceId!, c.auth));
  },

  getJobFillRates: async (c: HandlerContext) => {
    return (await analyticsService.computeJobFillRates(c.auth.workspaceId!, c.auth));
  },
};
