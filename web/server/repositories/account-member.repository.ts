import type { Role } from '../../lib/shared';
import { AccountMemberModel, type AccountMemberDoc } from '../models/account-member.model';
import { AccountModel } from '../models/account.model';
import { WorkspaceModel } from '../models/workspace.model';
import { WorkspaceMemberModel } from '../models/workspace-member.model';

export const accountMemberRepository = {
  create: (data: Partial<AccountMemberDoc>) => AccountMemberModel.create(data),

  find: (accountId: string, userId: string) =>
    AccountMemberModel.findOne({ accountId, userId }),

  listByAccount: (accountId: string) =>
    AccountMemberModel.find({ accountId }).sort({ createdAt: 1 }).lean(),

  listByUser: (userId: string) => AccountMemberModel.find({ userId }).lean(),

  updateRole: (id: string, role: Role) =>
    AccountMemberModel.findByIdAndUpdate(id, { role }, { new: true }),

  remove: (id: string) => AccountMemberModel.findByIdAndDelete(id),

  removeByAccountUser: (accountId: string, userId: string) =>
    AccountMemberModel.findOneAndDelete({ accountId, userId }),

  /** Idempotent upsert of a membership (used by migration + workspace/account creation). */
  upsert: (accountId: string, userId: string, role: Role, clerkMembershipId: string | null = null) =>
    AccountMemberModel.findOneAndUpdate(
      { accountId, userId },
      { $setOnInsert: { accountId, userId }, $set: { role, clerkMembershipId } },
      { new: true, upsert: true },
    ),

  /** Add a membership if the user has none yet; never changes an existing role. */
  ensure: (accountId: string, userId: string, role: Role) =>
    AccountMemberModel.updateOne(
      { accountId, userId },
      { $setOnInsert: { accountId, userId, role, clerkMembershipId: null } },
      { upsert: true },
    ),

  /**
   * Drop a user's account membership once they no longer belong to ANY of the
   * account's workspaces. Leaving one workspace must not remove someone who is
   * still in another, and the account's owner is never removed this way.
   */
  removeIfNoWorkspaceAccess: async (accountId: string, userId: string) => {
    const account = await AccountModel.findById(accountId).select('ownerUserId').lean();
    if (!account || String(account.ownerUserId) === userId) return;
    const workspaceIds = await WorkspaceModel.find({ accountId }).distinct('_id');
    const stillMember = await WorkspaceMemberModel.exists({ userId, workspaceId: { $in: workspaceIds } });
    if (!stillMember) await AccountMemberModel.deleteOne({ accountId, userId });
  },
};
