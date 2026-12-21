import type { BillingSubscriptionStatus, FeatureFlag, Role, WorkspacePlan } from '../../lib/shared';
import { ACTIVE_BILLING_STATUSES, ROLE_RANK, planIncludesFeature } from '../../lib/shared';
import type { AuthContext } from '../types/auth-context';
import { config } from '../config/env';
import { memberRepository } from '../repositories/member.repository';
import { accountRepository } from '../repositories/account.repository';
import { jobRepository } from '../repositories/job.repository';
import { applicationRepository } from '../repositories/application.repository';
import { isJobAccessible } from '../utils/job-access';
import { forbidden, insufficientCredits, notFound, planUpgradeRequired, subscriptionRequired, unauthorized } from '../utils/errors';
import { getTokenVerifier } from '../auth';
import { authService } from '../services/auth.service';
import { apiKeyService } from '../services/api-key.service';
import { API_KEY_PREFIX } from '../../lib/shared';
import type { BucketName } from '../ratelimit/mongo-limiter';

/**
 * Declarative replacements for the Express middleware in backend/src/middleware/auth.ts.
 * Each route lists its guards in the order Express ran them (the order only decides which
 * error a caller gets when several guards would fail).
 */
export type Guard =
  | 'subscription'
  | 'sourcingAccess'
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
  // API keys (`zlp_live_…`) are checked by us; everything else is a Clerk (or dev test) session token.
  if (token.startsWith(API_KEY_PREFIX)) return apiKeyService.authenticate(token);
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

export type SourcingAccess = { ok: true; usingStarterGrant: boolean } | { ok: false; error: Error };

/**
 * Sourcing normally needs an active paid plan that includes it. An account that received the one-time
 * starter grant may also use it for as long as it holds purchased/granted credits, so a new user can try
 * it before paying. Sending email stays behind the normal paid guards. Returns the reason instead of
 * throwing so the free estimate call can explain it.
 */
export async function evaluateSourcingAccess(workspaceId: string): Promise<SourcingAccess> {
  if (!config.features.TALENT_SOURCING) return { ok: false, error: forbidden('The TALENT_SOURCING feature is not enabled') };
  const account = await accountRepository.ensureForWorkspace(workspaceId);
  if (!account) return { ok: false, error: notFound('Billing account not found') };
  const status = (account.billing?.subscriptionStatus as BillingSubscriptionStatus) ?? 'none';
  const current = (account.plan as WorkspacePlan) ?? 'FREE';
  const subscribed = ACTIVE_BILLING_STATUSES.includes(status);
  if (subscribed && planIncludesFeature(current, 'TALENT_SOURCING')) return { ok: true, usingStarterGrant: false };
  if (account.starterGrantAt) {
    if ((account.credits?.purchasedBalance ?? 0) > 0) return { ok: true, usingStarterGrant: true };
    return { ok: false, error: insufficientCredits('SOURCING_PROFILE', 1, 0) };
  }
  return { ok: false, error: subscribed ? planUpgradeRequired('TALENT_SOURCING') : subscriptionRequired() };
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

  if (guard === 'sourcingAccess') {
    if (!auth.workspaceId) throw forbidden('You do not have access to this workspace');
    const access = await evaluateSourcingAccess(auth.workspaceId);
    if (!access.ok) throw access.error;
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
