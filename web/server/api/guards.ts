import type { BillingSubscriptionStatus, FeatureFlag, Role, WorkspacePlan } from '../../lib/shared';
import { ACTIVE_BILLING_STATUSES, ROLE_RANK, planIncludesFeature } from '../../lib/shared';
import type { AuthContext } from '../types/auth-context';
import { config } from '../config/env';
import { memberRepository } from '../repositories/member.repository';
import { accountRepository } from '../repositories/account.repository';
import { jobRepository } from '../repositories/job.repository';
import { applicationRepository } from '../repositories/application.repository';
import { isJobAccessible } from '../utils/job-access';
import { forbidden, notFound, planUpgradeRequired, subscriptionRequired, unauthorized } from '../utils/errors';
import { getTokenVerifier } from '../auth';
import { authService } from '../services/auth.service';
import type { BucketName } from '../ratelimit/mongo-limiter';

/**
 * Declarative replacements for the Express middleware in backend/src/middleware/auth.ts.
 * Each route lists its guards in the order Express ran them (the order only decides which
 * error a caller gets when several guards would fail).
 */
export type Guard =
  | 'subscription'
  | 'accountOwner'
  | 'jobAccess'
  | 'applicationAccess'
  | { role: Role }
  | { feature: keyof typeof config.features }
  | { plan: FeatureFlag }
  | { limit: BucketName };

export const role = (min: Role): Guard => ({ role: min });
export const feature = (flag: keyof typeof config.features): Guard => ({ feature: flag });
export const plan = (flag: FeatureFlag): Guard => ({ plan: flag });
export const limit = (bucket: BucketName): Guard => ({ limit: bucket });

/** Verifies the Bearer token and loads (or creates) the mirrored user. */
export async function authenticateRequest(req: Request): Promise<AuthContext> {
  const header = req.headers.get('authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized();
  const identity = await getTokenVerifier().verify(token);
  const user = await authService.ensureUser(identity);
  return { user };
}

/** Resolves workspace + role from `X-Workspace-Id` (or the path) and the caller's membership. Leaves them unset when not a member. */
export async function resolveWorkspace(auth: AuthContext, req: Request, params: Record<string, string>): Promise<void> {
  const wsId = (req.headers.get('x-workspace-id') ?? params.workspaceId ?? '').trim();
  if (!wsId || !/^[0-9a-fA-F]{24}$/.test(wsId)) return; // requireWorkspace rejects routes that need one
  const membership = await memberRepository.find(wsId, auth.user.id);
  if (!membership) return; // not a member: leave unset so requireWorkspace 403s
  auth.workspaceId = wsId;
  auth.role = membership.role as Role;
  auth.membershipId = String(membership._id);
}

export function requireWorkspace(auth: AuthContext): void {
  if (!auth.workspaceId || !auth.role) throw forbidden('You do not have access to this workspace');
}

export async function runGuard(
  guard: Exclude<Guard, { limit: BucketName }>,
  auth: AuthContext,
  params: Record<string, string>,
): Promise<void> {
  if (guard === 'subscription') {
    if (!auth.workspaceId) throw forbidden('You do not have access to this workspace');
    const account = await accountRepository.ensureForWorkspace(auth.workspaceId);
    if (!account) throw notFound('Billing account not found');
    const status = (account.billing?.subscriptionStatus as BillingSubscriptionStatus) ?? 'none';
    if (!ACTIVE_BILLING_STATUSES.includes(status)) throw subscriptionRequired();
    return;
  }

  if (guard === 'accountOwner') {
    // Plan, subscription and credits belong to the account (shared by all its
    // workspaces), so paying for them is the account owner's call, not any
    // workspace owner's or admin's.
    if (!auth.workspaceId) throw forbidden('You do not have access to this workspace');
    const account = await accountRepository.ensureForWorkspace(auth.workspaceId);
    if (!account) throw notFound('Billing account not found');
    if (String(account.ownerUserId) !== auth.user.id) {
      throw forbidden('Only the account owner can manage billing and buy credits');
    }
    return;
  }

  if (guard === 'jobAccess') {
    // A restricted job must be invisible (404) to an excluded recruiter, not merely blocked.
    const job = await jobRepository.findInWorkspace(auth.workspaceId!, params.jobId);
    if (!job || !isJobAccessible(auth, job.restrictedTo)) throw notFound('Job not found');
    return;
  }

  if (guard === 'applicationAccess') {
    const application = await applicationRepository.findInWorkspace(auth.workspaceId!, params.applicationId);
    if (!application || !isJobAccessible(auth, application.jobRestrictedTo)) throw notFound('Application not found');
    return;
  }

  if ('role' in guard) {
    const have = auth.role;
    if (!have || ROLE_RANK[have] < ROLE_RANK[guard.role]) {
      throw forbidden('You do not have permission to perform this action');
    }
    return;
  }

  if ('feature' in guard) {
    if (!config.features[guard.feature]) throw forbidden(`The ${guard.feature} feature is not enabled`);
    return;
  }

  if ('plan' in guard) {
    // The plan can only narrow the global kill-switch, never override it.
    if (!config.features[guard.plan]) throw forbidden(`The ${guard.plan} feature is not enabled`);
    if (!auth.workspaceId) throw forbidden('You do not have access to this workspace');
    const account = await accountRepository.ensureForWorkspace(auth.workspaceId);
    if (!account) throw notFound('Billing account not found');
    const current = (account.plan as WorkspacePlan) ?? 'FREE';
    if (!planIncludesFeature(current, guard.plan)) throw planUpgradeRequired(guard.plan);
  }
}
