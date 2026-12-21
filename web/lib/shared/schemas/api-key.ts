import { z } from 'zod';
import { objectIdSchema } from '../common';

/**
 * API credentials for non-browser clients (CLI, MCP server, scripts).
 *
 * A key is pinned to one workspace and acts as the user who created it. Routes are
 * closed to keys by default: a route is reachable only when it declares the scope it
 * needs (`route({ apiKey: 'read' }, …)`), and the key must hold that scope.
 */
export const API_SCOPES = ['read', 'pipeline:write', 'sourcing:use', 'outreach:send'] as const;
export type ApiScope = (typeof API_SCOPES)[number];

/** What a new key gets unless the user chooses otherwise. Sending email and moving candidates are opt-in. */
export const DEFAULT_API_SCOPES: ApiScope[] = ['read', 'sourcing:use'];

export const API_SCOPE_LABELS: Record<ApiScope, { label: string; description: string }> = {
  read: { label: 'Read', description: 'View jobs, candidates, sourcing searches, lists and usage.' },
  'sourcing:use': { label: 'Sourcing', description: 'Run talent searches and reveal or enrich profiles. Spends credits.' },
  'pipeline:write': { label: 'Pipeline changes', description: 'Add sourced people to a job and move candidates between stages.' },
  'outreach:send': { label: 'Send outreach', description: 'Create and send email campaigns to people. Off unless you turn it on.' },
};

export const API_KEY_SURFACES = ['api', 'mcp', 'cli', 'extension', 'slack'] as const;
export type ApiKeySurface = (typeof API_KEY_SURFACES)[number];

/** Public token format: `zlp_live_` + 43 url-safe characters. Only a SHA-256 hash is stored. */
export const API_KEY_PREFIX = 'zlp_live_';

const scopesSchema = z.array(z.enum(API_SCOPES)).min(1, 'Choose at least one scope').max(API_SCOPES.length);

export const createApiKeySchema = z.object({
  name: z.string().trim().min(1).max(80),
  scopes: scopesSchema.default(DEFAULT_API_SCOPES),
  surface: z.enum(API_KEY_SURFACES).default('api'),
  /** Days until the key stops working. Omit for no expiry. */
  expiresInDays: z.number().int().min(1).max(365).optional(),
  /** Most credits this key may spend per UTC day. Null/omitted: only the account balance limits it. */
  dailyCreditLimit: z.number().int().min(1).max(1_000_000).nullable().optional(),
});
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;

export interface ApiKeyDto {
  id: string;
  name: string;
  /** First characters of the token, for recognition only. */
  prefix: string;
  scopes: ApiScope[];
  surface: ApiKeySurface;
  workspaceId: string;
  createdByName: string | null;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  dailyCreditLimit: number | null;
  /** Credits this key has spent today (UTC). */
  spentToday: number;
}

export interface CreatedApiKeyDto extends ApiKeyDto {
  /** The full token. Shown once, never retrievable again. */
  token: string;
}

// ---------------------------------------------------------------------------
// Device authorization (RFC 8628 style): how the CLI gets a key without the user pasting one.
// ---------------------------------------------------------------------------

export const deviceCodeRequestSchema = z.object({
  clientName: z.string().trim().min(1).max(60).default('Zliptal CLI'),
  surface: z.enum(['cli', 'mcp']).default('cli'),
  /** Scopes the client would like. The user can grant fewer on the approval page. */
  scopes: scopesSchema.optional(),
});
export type DeviceCodeRequest = z.infer<typeof deviceCodeRequestSchema>;

export interface DeviceCodeResponse {
  deviceCode: string;
  /** Short code the user confirms in the browser, like `ABCD-EFGH`. */
  userCode: string;
  verificationUri: string;
  verificationUriComplete: string;
  /** Seconds until the codes expire. */
  expiresIn: number;
  /** Minimum seconds between polls. */
  interval: number;
}

export const deviceTokenRequestSchema = z.object({
  deviceCode: z.string().min(20).max(200),
});
export type DeviceTokenRequest = z.infer<typeof deviceTokenRequestSchema>;

export interface DeviceTokenResponse {
  token: string;
  tokenType: 'Bearer';
  scopes: ApiScope[];
  workspaceId: string;
  keyId: string;
}

export const deviceLookupQuerySchema = z.object({
  userCode: z.string().trim().min(4).max(20),
});

export const deviceApproveSchema = z.object({
  userCode: z.string().trim().min(4).max(20),
  workspaceId: objectIdSchema,
  scopes: scopesSchema,
  dailyCreditLimit: z.number().int().min(1).max(1_000_000).nullable().optional(),
});
export type DeviceApproveInput = z.infer<typeof deviceApproveSchema>;

export const deviceDenySchema = z.object({
  userCode: z.string().trim().min(4).max(20),
});

export interface DevicePendingDto {
  userCode: string;
  clientName: string;
  surface: 'cli' | 'mcp';
  requestedScopes: ApiScope[];
  expiresAt: string;
}

// ---------------------------------------------------------------------------
// Sourcing estimate and usage (free calls an agent makes before it spends).
// ---------------------------------------------------------------------------

export const sourcingEstimateInputSchema = z.object({
  size: z.coerce.number().int().min(1).max(100).optional(),
});
export type SourcingEstimateInput = z.infer<typeof sourcingEstimateInputSchema>;

export interface SourcingEstimateDto {
  /** Profiles the next page would ask for. */
  pageSize: number;
  /** Worst case for one search or load-more page. People you already have cost nothing, so the real charge can be lower. */
  maxCredits: number;
  creditsPerNewProfile: number;
  /** Cost of one enrichment, for reference. */
  enrichCredits: number;
  balance: { total: number; allowanceRemaining: number; purchased: number };
  /** True when the account can run a search now. */
  eligible: boolean;
  /** Why not, when `eligible` is false. */
  reason: string | null;
  /** True when this account is using the starter grant rather than a paid plan. */
  usingStarterGrant: boolean;
}

export interface UsageDto {
  credits: { total: number; allowanceRemaining: number; purchased: number; periodResetAt: string | null };
  plan: string;
  /** Present when the request was made with an API key. */
  key: { id: string; name: string; scopes: ApiScope[]; dailyCreditLimit: number | null; spentToday: number } | null;
  recent: { at: string; feature: string | null; credits: number; reason: string }[];
}
