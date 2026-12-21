import crypto from 'node:crypto';
import type {
  ApiScope,
  DeviceApproveInput,
  DeviceCodeRequest,
  DeviceCodeResponse,
  DevicePendingDto,
  DeviceTokenResponse,
  Role,
} from '../../lib/shared';
import { DEFAULT_API_SCOPES, ACTIVE_BILLING_STATUSES } from '../../lib/shared';
import { config } from '../config/env';
import { deviceAuthRepository } from '../repositories/api-key.repository';
import { accountRepository } from '../repositories/account.repository';
import { memberRepository } from '../repositories/member.repository';
import { userRepository } from '../repositories/user.repository';
import { apiKeyService, assertScopesAllowed, hashToken } from './api-key.service';
import { creditsService } from './credits.service';
import { auditService } from './audit.service';
import { isDisposableEmail, normalizeEmailForGrant } from '../utils/starter-grant';
import { badRequest, forbidden, notFound } from '../utils/errors';
import { logger } from '../utils/logger';

const CODE_TTL_SECONDS = 600;
const POLL_INTERVAL_SECONDS = 5;
// No vowels or look-alikes, so a code cannot spell a word or be misread.
const USER_CODE_ALPHABET = 'BCDFGHJKLMNPQRSTVWXZ23456789';

function newUserCode(): string {
  let out = '';
  const bytes = crypto.randomBytes(8);
  for (let i = 0; i < 8; i++) out += USER_CODE_ALPHABET[bytes[i] % USER_CODE_ALPHABET.length];
  return out;
}

export const formatUserCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;
export const normalizeUserCode = (code: string) => code.replace(/[^A-Za-z0-9]/g, '').toUpperCase();

/** A polling answer the client must act on. Shaped like RFC 8628's `error` values. */
function deviceError(error: 'authorization_pending' | 'slow_down' | 'expired_token' | 'access_denied' | 'invalid_grant', message: string, extra?: object) {
  return badRequest(message, { error, ...extra });
}

export const deviceAuthService = {
  /** Step 1, called by the CLI with no login: hands out a secret device code and a short code to confirm. */
  async start(input: DeviceCodeRequest, ip: string | null): Promise<DeviceCodeResponse> {
    const deviceCode = crypto.randomBytes(32).toString('base64url');
    const userCode = newUserCode();
    await deviceAuthRepository.create({
      deviceCodeHash: hashToken(deviceCode),
      userCode,
      clientName: input.clientName,
      surface: input.surface,
      requestedScopes: input.scopes ?? DEFAULT_API_SCOPES,
      expiresAt: new Date(Date.now() + CODE_TTL_SECONDS * 1000),
      interval: POLL_INTERVAL_SECONDS,
      ip,
    });
    const base = `${config.publicAppUrl.replace(/\/$/, '')}/app/connect`;
    return {
      deviceCode,
      userCode: formatUserCode(userCode),
      verificationUri: base,
      verificationUriComplete: `${base}?code=${formatUserCode(userCode)}`,
      expiresIn: CODE_TTL_SECONDS,
      interval: POLL_INTERVAL_SECONDS,
    };
  },

  /** What the approval page shows for a code the user typed or followed. */
  async lookup(userCodeRaw: string): Promise<DevicePendingDto> {
    const row = await deviceAuthRepository.findPendingByUserCode(normalizeUserCode(userCodeRaw));
    if (!row) throw notFound('That code is invalid or has expired. Run the login command again.');
    return {
      userCode: formatUserCode(row.userCode),
      clientName: row.clientName,
      surface: row.surface as 'cli' | 'mcp',
      requestedScopes: row.requestedScopes as ApiScope[],
      expiresAt: row.expiresAt.toISOString(),
    };
  },

  /**
   * Step 2, by a signed-in user: confirm the code for one workspace with the scopes they choose (never more
   * than the client asked for). The first approval on an account may also give the starter credits.
   */
  async approve(userId: string, input: DeviceApproveInput): Promise<{ starterCredits: number }> {
    const row = await deviceAuthRepository.findPendingByUserCode(normalizeUserCode(input.userCode));
    if (!row) throw notFound('That code is invalid or has expired. Run the login command again.');

    const membership = await memberRepository.find(input.workspaceId, userId);
    if (!membership) throw forbidden('You do not have access to that workspace');
    const role = membership.role as Role;

    const asked = new Set(row.requestedScopes as ApiScope[]);
    const extra = input.scopes.filter((s) => !asked.has(s));
    if (extra.length) throw badRequest(`This login did not ask for: ${extra.join(', ')}`);
    assertScopesAllowed(role, input.scopes);

    const approved = await deviceAuthRepository.approve(String(row._id), {
      userId: userId as any,
      workspaceId: input.workspaceId as any,
      grantedScopes: input.scopes,
      dailyCreditLimit: input.dailyCreditLimit ?? null,
    });
    if (!approved) throw notFound('That code was already used or has expired. Run the login command again.');

    await auditService.log({
      workspaceId: input.workspaceId,
      userId,
      action: 'device_login.approved',
      resourceType: 'device_authorization',
      resourceId: String(row._id),
      metadata: { client: row.clientName, scopes: input.scopes },
    });

    return { starterCredits: await this.maybeGrantStarter(userId, input.workspaceId) };
  },

  async deny(userCodeRaw: string): Promise<void> {
    const row = await deviceAuthRepository.findPendingByUserCode(normalizeUserCode(userCodeRaw));
    if (row) await deviceAuthRepository.deny(String(row._id));
  },

  /**
   * Gives the one-time starter credits when the grant is on, the account is not already on a paid plan,
   * the owner's email is not a throwaway one, and this mailbox has not had the grant before.
   * Returns the credits given (0 when none). Never throws: a failed grant must not fail the login.
   */
  async maybeGrantStarter(userId: string, workspaceId: string): Promise<number> {
    const amount = config.apiAccess.starterGrantCredits;
    if (amount <= 0) return 0;
    try {
      const account = await accountRepository.ensureForWorkspace(workspaceId);
      if (!account) return 0;
      const paid =
        ACTIVE_BILLING_STATUSES.includes((account.billing?.subscriptionStatus as any) ?? 'none') && account.plan !== 'FREE';
      if (paid || account.starterGrantAt) return 0;
      // The grant belongs to the account's owner, so it follows the owner's mailbox, not whoever approved.
      const owner = await userRepository.findById(String(account.ownerUserId));
      if (!owner || isDisposableEmail(owner.email)) return 0;
      const given = await creditsService.grantStarter(String(account._id), amount, normalizeEmailForGrant(owner.email));
      return given ? amount : 0;
    } catch (err) {
      logger.error({ err, workspaceId }, 'starter grant failed');
      return 0;
    }
  },

  /**
   * Step 3, polled by the CLI: while the user has not acted, says so (and slows the client down if it polls
   * too fast); once approved, mints the key exactly once and returns the token.
   */
  async exchange(deviceCode: string): Promise<DeviceTokenResponse> {
    const row = await deviceAuthRepository.findByDeviceHash(hashToken(deviceCode));
    if (!row) throw deviceError('invalid_grant', 'Unknown device code');
    if (row.expiresAt.getTime() <= Date.now()) throw deviceError('expired_token', 'The code expired. Run the login command again.');
    if (row.status === 'denied') throw deviceError('access_denied', 'The login was denied.');
    if (row.status === 'consumed') throw deviceError('invalid_grant', 'This code was already used.');

    if (row.status === 'pending') {
      const sinceLast = row.lastPolledAt ? (Date.now() - row.lastPolledAt.getTime()) / 1000 : Infinity;
      const tooFast = sinceLast < row.interval - 0.5;
      const interval = tooFast ? row.interval + 5 : row.interval;
      await deviceAuthRepository.recordPoll(String(row._id), interval);
      throw tooFast
        ? deviceError('slow_down', 'Polling too fast', { interval })
        : deviceError('authorization_pending', 'Waiting for approval in the browser', { interval });
    }

    // approved: claim it once, then mint.
    const claimed = await deviceAuthRepository.consume(String(row._id));
    if (!claimed || !claimed.userId || !claimed.workspaceId) throw deviceError('invalid_grant', 'This code was already used.');
    const membership = await memberRepository.find(String(claimed.workspaceId), String(claimed.userId));
    if (!membership) throw deviceError('access_denied', 'The approving user no longer has access to the workspace.');

    const created = await apiKeyService.create(String(claimed.workspaceId), String(claimed.userId), membership.role as Role, {
      name: `${claimed.clientName}`,
      scopes: claimed.grantedScopes as ApiScope[],
      surface: claimed.surface as 'cli' | 'mcp',
      dailyCreditLimit: claimed.dailyCreditLimit ?? undefined,
      expiresInDays: 90,
    });
    return {
      token: created.token,
      tokenType: 'Bearer',
      scopes: created.scopes,
      workspaceId: created.workspaceId,
      keyId: created.id,
    };
  },
};
