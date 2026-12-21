import { describe, it, expect } from 'vitest';
import manifest from '../fixtures/express-route-manifest.json';
import { listRouteFiles } from '../helpers/app';

/**
 * The Express API is gone; its route manifest (captured from the live router stack before deletion) is the
 * contract. Every endpoint must still exist, under the same method and path, with the same guards in the
 * same order.
 */
const LIMITS: Record<string, string> = {
  aiLimiter: 'ai',
  publicApplyLimiter: 'publicApply',
  uploadLimiter: 'upload',
  testEmailLimiter: 'testEmail',
  authLimiter: 'auth',
};

function expectedGuardTokens(guards: any[]): string[] {
  const tokens: string[] = [];
  const seen = new Set<string>();
  for (const g of guards) {
    const key = JSON.stringify(g);
    if (['authenticate', 'resolveWorkspace', 'requireWorkspace'].includes(g.kind) || seen.has(key)) continue;
    seen.add(key);
    if (g.kind === 'requireActiveSubscription') tokens.push("'subscription'");
    else if (g.kind === 'requireJobAccess') tokens.push("'jobAccess'");
    else if (g.kind === 'requireApplicationJobAccess') tokens.push("'applicationAccess'");
    else if (g.kind === 'requireRole') tokens.push(`role('${g.arg}')`);
    else if (g.kind === 'requireFeature') tokens.push(`feature('${g.arg}')`);
    else if (g.kind === 'requirePlanFeature') tokens.push(`plan('${g.arg}')`);
    else if (g.kind === 'rateLimit') tokens.push(`limit('${LIMITS[g.name]}')`);
  }
  return tokens;
}

/**
 * Sourcing routes that API keys use swap the paid-plan trio for one `'sourcingAccess'` guard, which allows
 * everything the trio did plus accounts holding the one-time starter grant. It is a deliberate superset.
 */
const SOURCING_TRIO = ["'subscription'", "feature('TALENT_SOURCING')", "plan('TALENT_SOURCING')"];
function collapseSourcingTrio(tokens: string[], line: string): string[] {
  if (!line.includes("'sourcingAccess'")) return tokens;
  const at = tokens.findIndex((t, i) => SOURCING_TRIO.every((x, j) => tokens[i + j] === x));
  if (at < 0) return tokens;
  return [...tokens.slice(0, at), "'sourcingAccess'", ...tokens.slice(at + SOURCING_TRIO.length)];
}

describe('route parity with the retired Express API', () => {
  const files = listRouteFiles();
  const byPattern = new Map(files.map((f) => [f.pattern, f]));

  it('has all 150 original endpoints', () => {
    expect(manifest.length).toBe(150);
  });

  it.each(manifest.map((m) => [`${m.method} ${m.path}`, m] as const))('%s', (_name, m) => {
    const file = byPattern.get(m.path);
    expect(file, `no route file for ${m.path}`).toBeDefined();
    expect(file!.methods).toContain(m.method);

    const line = file!.source.split('\n').find((l) => l.startsWith(`export const ${m.method} = route(`));
    expect(line, `no ${m.method} handler in ${m.path}`).toBeDefined();

    const auth = m.guards.some((g: any) => g.kind === 'requireWorkspace') ? 'workspace' : m.guards.some((g: any) => g.kind === 'authenticate') ? 'user' : 'public';
    if (auth === 'public') expect(line).not.toContain('auth:');
    else expect(line).toContain(`auth: '${auth}'`);

    // Guards appear in the same order as in Express.
    let from = 0;
    for (const token of collapseSourcingTrio(expectedGuardTokens(m.guards), line!)) {
      const at = line!.indexOf(token, from);
      expect(at, `${m.method} ${m.path}: missing/misordered guard ${token}`).toBeGreaterThanOrEqual(0);
      from = at + token.length;
    }
  });

  it('also serves the app-level routes the Express app mounted outside /api/v1', () => {
    for (const p of ['/api/v1/webhooks/dodo', '/api/v1/webhooks/clerk', '/api/health', '/api/internal/queue/drain', '/files/mock']) {
      expect(byPattern.has(p), p).toBe(true);
    }
  });
});
