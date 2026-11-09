import type { HandlerContext } from '../api';
import { created } from '../api';
import { referralService } from '../services/referral.service';
import type { CreateReferralInput, UpdateReferralRewardInput } from '../../lib/shared';

export const referralController = {
  listMine: async (c: HandlerContext) => {
    const referrals = await referralService.listMine(c.auth.workspaceId!, c.auth.user.id);
    return (referrals);
  },

  create: async (c: HandlerContext) => {
    const referral = await referralService.getOrCreate(
      c.auth.workspaceId!,
      c.auth,
      c.body as CreateReferralInput,
    );
    return created(referral);
  },

  listForWorkspace: async (c: HandlerContext) => {
    const referrals = await referralService.listForWorkspace(c.auth.workspaceId!);
    return (referrals);
  },

  updateReward: async (c: HandlerContext) => {
    const referral = await referralService.updateReward(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.params.referralId,
      c.body as UpdateReferralRewardInput,
    );
    return (referral);
  },

  resolvePublic: async (c: HandlerContext) => {
    return (await referralService.resolvePublic(c.params.code));
  },
};
