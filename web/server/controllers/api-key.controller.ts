import type { HandlerContext } from '../api';
import { created } from '../api';
import type {
  CreateApiKeyInput,
  DeviceApproveInput,
  DeviceCodeRequest,
  DeviceTokenRequest,
  SourcingEstimateDto,
  SourcingEstimateInput,
  UsageDto,
} from '../../lib/shared';
import { CREDIT_CATALOG, creditsFor, SOURCING_PAGE_SIZE } from '../../lib/shared';
import { apiKeyService } from '../services/api-key.service';
import { deviceAuthService } from '../services/device-auth.service';
import { sourcingService } from '../services/sourcing.service';
import { creditsService } from '../services/credits.service';
import { accountRepository } from '../repositories/account.repository';
import { evaluateSourcingAccess } from '../api/guards';
import { notFound } from '../utils/errors';

const totalOf = (a: { credits?: { allowanceRemaining?: number | null; purchasedBalance?: number | null } | null }) => ({
  allowanceRemaining: a.credits?.allowanceRemaining ?? 0,
  purchased: a.credits?.purchasedBalance ?? 0,
  total: (a.credits?.allowanceRemaining ?? 0) + (a.credits?.purchasedBalance ?? 0),
});

export const apiKeyController = {
  list: async (c: HandlerContext) => apiKeyService.list(c.auth.workspaceId!, c.auth.user.id, c.auth.role!),

  create: async (c: HandlerContext) =>
    created(await apiKeyService.create(c.auth.workspaceId!, c.auth.user.id, c.auth.role!, c.body as CreateApiKeyInput)),

  revoke: async (c: HandlerContext) => {
    await apiKeyService.revoke(c.auth.workspaceId!, c.params.keyId, c.auth.user.id, c.auth.role!);
    return { revoked: true };
  },

  // ---- device login ------------------------------------------------------
  deviceCode: async (c: HandlerContext) => created(await deviceAuthService.start(c.body as DeviceCodeRequest, c.ip)),

  deviceToken: async (c: HandlerContext) => deviceAuthService.exchange((c.body as DeviceTokenRequest).deviceCode),

  deviceLookup: async (c: HandlerContext) => deviceAuthService.lookup((c.query as { userCode: string }).userCode),

  deviceApprove: async (c: HandlerContext) => deviceAuthService.approve(c.auth.user.id, c.body as DeviceApproveInput),

  deviceDeny: async (c: HandlerContext) => {
    await deviceAuthService.deny((c.body as { userCode: string }).userCode);
    return { denied: true };
  },

  // ---- free calls an agent makes before it spends -------------------------
  /** Cost of the next sourcing page and whether the account can run it. Never calls the paid provider. */
  estimate: async (c: HandlerContext): Promise<SourcingEstimateDto> => {
    const input = c.body as SourcingEstimateInput;
    const size = input.size ?? SOURCING_PAGE_SIZE;
    const account = await accountRepository.ensureForWorkspace(c.auth.workspaceId!);
    if (!account) throw notFound('Billing account not found');
    await creditsService.ensurePeriodCurrent(String(account._id));
    const fresh = (await accountRepository.ensureForWorkspace(c.auth.workspaceId!)) ?? account;
    const access = await evaluateSourcingAccess(c.auth.workspaceId!);
    const maxCredits = sourcingService.worstCaseCredits(size);
    const balance = totalOf(fresh as any);
    const enough = balance.total >= maxCredits;
    return {
      pageSize: size,
      maxCredits,
      creditsPerNewProfile: CREDIT_CATALOG.SOURCING_PROFILE.creditsPerUnit,
      enrichCredits: creditsFor('PROFILE_ENRICH', 1),
      balance,
      eligible: access.ok && enough,
      reason: !access.ok ? access.error.message : enough ? null : `This page could cost up to ${maxCredits} credits and the balance is ${balance.total}. Try a smaller size or add credits.`,
      usingStarterGrant: access.ok ? access.usingStarterGrant : false,
    };
  },

  usage: async (c: HandlerContext): Promise<UsageDto> => {
    const account = await accountRepository.ensureForWorkspace(c.auth.workspaceId!);
    if (!account) throw notFound('Billing account not found');
    await creditsService.ensurePeriodCurrent(String(account._id));
    const fresh = (await accountRepository.ensureForWorkspace(c.auth.workspaceId!)) ?? account;
    const history = await creditsService.history(String(account._id), 5);
    const key = c.auth.apiKey;
    return {
      credits: {
        ...totalOf(fresh as any),
        periodResetAt: fresh.credits?.periodResetAt ? new Date(fresh.credits.periodResetAt).toISOString() : null,
      },
      plan: String(fresh.plan ?? 'FREE'),
      key: key
        ? {
            id: key.id,
            name: key.name,
            scopes: key.scopes,
            dailyCreditLimit: key.dailyCreditLimit,
            spentToday: key.spentToday,
          }
        : null,
      recent: history.map((h) => ({ at: h.createdAt, feature: h.feature, credits: h.delta, reason: h.reason })),
    };
  },
};

