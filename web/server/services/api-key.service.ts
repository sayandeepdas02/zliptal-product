import crypto from 'node:crypto';
import type { ApiKeyDto, ApiScope, CreateApiKeyInput, CreatedApiKeyDto, Role } from '../../lib/shared';
import { API_KEY_PREFIX, API_SCOPES, ROLE_RANK } from '../../lib/shared';
import { apiKeyRepository } from '../repositories/api-key.repository';
import { memberRepository } from '../repositories/member.repository';
import { userRepository } from '../repositories/user.repository';
import type { ApiKeyDoc } from '../models/api-key.model';
import type { AuthContext } from '../types/auth-context';
import { auditService } from './audit.service';
import { badRequest, forbidden, notFound, spendLimitExceeded, unauthorized } from '../utils/errors';

export const hashToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

/** `zlp_live_` + 32 random bytes, url-safe. */
export function generateToken(): string {
  return `${API_KEY_PREFIX}${crypto.randomBytes(32).toString('base64url')}`;
}

/** Scopes a role may hold. Viewers read; recruiters and above may also spend, change the pipeline and send. */
function scopesAllowedFor(role: Role): ApiScope[] {
  return ROLE_RANK[role] >= ROLE_RANK.recruiter ? [...API_SCOPES] : ['read'];
}

export function assertScopesAllowed(role: Role, scopes: ApiScope[]): void {
  const allowed = scopesAllowedFor(role);
  const denied = scopes.filter((s) => !allowed.includes(s));
  if (denied.length) throw forbidden(`Your role cannot grant these scopes: ${denied.join(', ')}`);
}

async function toDto(doc: ApiKeyDoc & { _id: unknown; createdAt?: Date }, createdByName: string | null = null): Promise<ApiKeyDto> {
  return {
    id: String(doc._id),
    name: doc.name,
    prefix: doc.prefix,
    scopes: doc.scopes as ApiScope[],
    surface: doc.surface as ApiKeyDto['surface'],
    workspaceId: String(doc.workspaceId),
    createdByName,
    createdAt: (doc.createdAt ?? new Date()).toISOString(),
    lastUsedAt: doc.lastUsedAt ? doc.lastUsedAt.toISOString() : null,
    expiresAt: doc.expiresAt ? doc.expiresAt.toISOString() : null,
    revokedAt: doc.revokedAt ? doc.revokedAt.toISOString() : null,
    dailyCreditLimit: doc.dailyCreditLimit ?? null,
    spentToday: apiKeyRepository.spentToday(doc),
  };
}

export const apiKeyService = {
  /** Mints a key and returns it with its one-time token. */
  async create(
    workspaceId: string,
    userId: string,
    role: Role,
    input: CreateApiKeyInput,
  ): Promise<CreatedApiKeyDto> {
    assertScopesAllowed(role, input.scopes);
    const token = generateToken();
    const doc = await apiKeyRepository.create({
      workspaceId: workspaceId as any,
      userId: userId as any,
      name: input.name,
      prefix: token.slice(0, API_KEY_PREFIX.length + 6),
      hash: hashToken(token),
      scopes: input.scopes,
      surface: input.surface,
      expiresAt: input.expiresInDays ? new Date(Date.now() + input.expiresInDays * 86_400_000) : null,
      dailyCreditLimit: input.dailyCreditLimit ?? null,
    });
    await auditService.log({
      workspaceId,
      userId,
      action: 'api_key.created',
      resourceType: 'api_key',
      resourceId: String(doc._id),
      metadata: { name: input.name, scopes: input.scopes, surface: input.surface },
    });
    return { ...(await toDto(doc.toObject() as any)), token };
  },

  /** Admins and owners see every key in the workspace; everyone else sees their own. */
  async list(workspaceId: string, userId: string, role: Role): Promise<ApiKeyDto[]> {
    const rows = await apiKeyRepository.listByWorkspace(workspaceId, ROLE_RANK[role] >= ROLE_RANK.admin ? undefined : userId);
    const names = new Map<string, string>();
    for (const r of rows) {
      const id = String(r.userId);
      if (!names.has(id)) names.set(id, (await userRepository.findById(id))?.name ?? '');
    }
    return Promise.all(rows.map((r) => toDto(r.toObject() as any, names.get(String(r.userId)) || null)));
  },

  async revoke(workspaceId: string, keyId: string, actorUserId: string, role: Role): Promise<void> {
    const key = await apiKeyRepository.findInWorkspace(workspaceId, keyId);
    if (!key) throw notFound('API key not found');
    const mine = String(key.userId) === actorUserId;
    if (!mine && ROLE_RANK[role] < ROLE_RANK.admin) throw forbidden('You can only revoke your own keys');
    const revoked = await apiKeyRepository.revoke(keyId);
    if (revoked) {
      await auditService.log({
        workspaceId,
        userId: actorUserId,
        action: 'api_key.revoked',
        resourceType: 'api_key',
        resourceId: keyId,
        metadata: { name: key.name },
      });
    }
  },

  /**
   * Resolves a `zlp_` token to the user it acts as, pinned to its workspace. Fails the same way for an
   * unknown, revoked or expired token, and when the user has left the workspace.
   */
  async authenticate(token: string): Promise<AuthContext> {
    const key = await apiKeyRepository.findByHash(hashToken(token));
    const invalid = () => unauthorized('Invalid or expired API key');
    if (!key || key.revokedAt) throw invalid();
    if (key.expiresAt && key.expiresAt.getTime() <= Date.now()) throw invalid();

    const membership = await memberRepository.find(String(key.workspaceId), String(key.userId));
    const user = await userRepository.findById(String(key.userId));
    if (!membership || !user) throw invalid();

    const role = membership.role as Role;
    // A demoted user cannot keep powers the role no longer allows.
    const scopes = (key.scopes as ApiScope[]).filter((s) => scopesAllowedFor(role).includes(s));

    await apiKeyRepository.touch(String(key._id));
    return {
      user: { id: String(user._id), supabaseId: '', email: user.email, name: user.name },
      workspaceId: String(key.workspaceId),
      role,
      membershipId: String(membership._id),
      apiKey: {
        id: String(key._id),
        name: key.name,
        scopes,
        surface: key.surface as ApiKeyDto['surface'],
        dailyCreditLimit: key.dailyCreditLimit ?? null,
        spentToday: apiKeyRepository.spentToday(key),
      },
    };
  },

  /**
   * Refuses a spend before anything is charged: over the caller's own `maxCredits`, or over the key's
   * daily limit. Browser sessions have no key and pass unless they set `maxCredits`.
   */
  assertCanSpend(auth: AuthContext, worstCase: number, maxCredits?: number | null): void {
    if (maxCredits != null && worstCase > maxCredits) {
      throw spendLimitExceeded(`This could cost up to ${worstCase} credits, more than your limit of ${maxCredits}.`, {
        worstCase,
        maxCredits,
      });
    }
    const key = auth.apiKey;
    if (key?.dailyCreditLimit != null && key.spentToday + worstCase > key.dailyCreditLimit) {
      throw spendLimitExceeded(
        `This key's daily limit is ${key.dailyCreditLimit} credits and it has used ${key.spentToday}. This call could cost up to ${worstCase}.`,
        { worstCase, dailyCreditLimit: key.dailyCreditLimit, spentToday: key.spentToday },
      );
    }
  },

  /** Adds what a call actually cost to the key's daily total. */
  async recordSpend(auth: AuthContext, credits: number): Promise<void> {
    if (auth.apiKey && credits > 0) await apiKeyRepository.addSpend(auth.apiKey.id, credits);
  },
};

export function parseMaxCredits(value: unknown): number | null {
  if (value == null || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw badRequest('maxCredits must be a non-negative number');
  return n;
}
