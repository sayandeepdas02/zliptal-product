import type { Role, ApiScope, ApiKeySurface } from '../../lib/shared';

export interface AuthUser {
  id: string; // Mongo user _id
  supabaseId: string;
  email: string;
  name: string;
}

/** Present when the request was authenticated with an API key instead of a browser session. */
export interface ApiKeyContext {
  id: string;
  name: string;
  scopes: ApiScope[];
  surface: ApiKeySurface;
  dailyCreditLimit: number | null;
  /** Credits already spent today (UTC) when the request started. */
  spentToday: number;
}

/** Populated by the auth middleware chain (spec §79). */
export interface AuthContext {
  user: AuthUser;
  workspaceId?: string;
  role?: Role;
  membershipId?: string;
  /** Set for API-key requests. Such requests are pinned to the key's workspace and limited to its scopes. */
  apiKey?: ApiKeyContext;
}
