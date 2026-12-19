import { Schema, type InferSchemaType, type Model } from 'mongoose';
import { model, models } from '../db/model';
import { ROLES } from '../../lib/shared';

/**
 * A user's membership of an Account (the billing entity): one row per person who
 * belongs to ANY of the account's workspaces. Kept in step by invite acceptance,
 * member removal and the Clerk sync (removed only when they leave the account's
 * last workspace). Access checks still use WorkspaceMember + role; billing
 * authority is Account.ownerUserId.
 */
const accountMemberSchema = new Schema(
  {
    accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ROLES, required: true },
    clerkMembershipId: { type: String, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'account_members' },
);

// One membership per (account, user); also index by user for "my accounts".
accountMemberSchema.index({ accountId: 1, userId: 1 }, { unique: true });
accountMemberSchema.index({ userId: 1 });

export type AccountMemberDoc = InferSchemaType<typeof accountMemberSchema>;
export const AccountMemberModel =
  (models.AccountMember as Model<AccountMemberDoc>) ||
  model<AccountMemberDoc>('AccountMember', accountMemberSchema);
