import { config } from '../config/env';
import { unauthorized } from '../utils/errors';
import type { AuthTokenVerifier, VerifiedIdentity } from '../types/token-verifier';
import { TestTokenVerifier } from './test-verifier';
import { ClerkVerifier } from './clerk-verifier';

/** Tries the dev/test token first (never in production), then Clerk. */
class CompositeVerifier implements AuthTokenVerifier {
  private test = new TestTokenVerifier();
  private clerk = new ClerkVerifier();

  async verify(token: string): Promise<VerifiedIdentity> {
    if (config.auth.allowTestTokens) {
      try {
        return await this.test.verify(token);
      } catch {
        /* fall through to Clerk */
      }
    }
    if (config.auth.clerkSecretKey) {
      return this.clerk.verify(token);
    }
    throw unauthorized('Invalid or expired token');
  }
}

let instance: AuthTokenVerifier | null = null;
export function getTokenVerifier(): AuthTokenVerifier {
  if (!instance) instance = new CompositeVerifier();
  return instance;
}
export { mintTestToken } from './test-verifier';
export type { AuthTokenVerifier, VerifiedIdentity } from '../types/token-verifier';
