import type { HandlerContext } from '../api';
import { candidateService } from '../services/candidate.service';
import type { CandidateListQuery } from '../../lib/shared';

export const candidateController = {
  list: async (c: HandlerContext) => {
    const result = await candidateService.list(
      c.auth.workspaceId!,
      c.query as unknown as CandidateListQuery,
      c.auth,
    );
    return (result);
  },

  getProfile: async (c: HandlerContext) => {
    const profile = await candidateService.getProfile(c.auth.workspaceId!, c.params.candidateId, c.auth);
    return (profile);
  },

  getResumeUrl: async (c: HandlerContext) => {
    const url = await candidateService.getResumeUrl(c.auth.workspaceId!, c.params.candidateId, c.auth, {
      disposition: (c.query.disposition === 'attachment' ? 'attachment' : 'inline'),
      originOverride: c.origin,
    });
    return ({ url });
  },
};
