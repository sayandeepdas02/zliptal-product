import { describe, it, expect } from 'vitest';
import expected from '../fixtures/api-key-routes.json';
import { listRouteFiles } from '../helpers/app';

/**
 * Which routes an API key (`zlp_live_…`) can reach, and with which scope. Routes are closed to keys by
 * default, so this list is the whole attack surface of a leaked key. Adding a route here is a deliberate
 * change: update `test/fixtures/api-key-routes.json` in the same commit so the diff gets reviewed.
 *
 * Regenerate: `UPDATE_API_KEY_ROUTES=1 npx vitest run test/integration/api-key-routes.test.ts`
 */
function collect(): { method: string; path: string; scope: string }[] {
  const out: { method: string; path: string; scope: string }[] = [];
  for (const f of listRouteFiles()) {
    for (const line of f.source.split('\n')) {
      const m = line.match(/^export const (GET|POST|PUT|PATCH|DELETE) = route\(.*\bapiKey: '([a-z:]+)'/);
      if (m) out.push({ method: m[1], path: f.pattern, scope: m[2] });
    }
  }
  return out.sort((a, b) => (a.path + a.method).localeCompare(b.path + b.method));
}

// Areas a key must never reach, whatever scope it holds.
const NEVER = [
  '/api/v1/api-keys',
  '/api/v1/oauth/device/approve',
  '/api/v1/workspaces',
  '/api/v1/auth',
  '/api/v1/gdpr',
  '/api/v1/webhook-endpoints',
  '/api/v1/webhooks',
  '/api/v1/company',
  '/api/internal',
];

describe('API key route allowlist', () => {
  const actual = collect();

  it('matches the reviewed snapshot', () => {
    if (process.env.UPDATE_API_KEY_ROUTES) {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      require('node:fs').writeFileSync(`${__dirname}/../fixtures/api-key-routes.json`, JSON.stringify(actual, null, 2) + '\n');
    }
    expect(actual).toEqual(expected);
  });

  it('never opens account, billing, member, key or privacy routes', () => {
    const bad = actual.filter((r) => NEVER.some((p) => r.path === p || r.path.startsWith(p + '/')));
    expect(bad).toEqual([]);
  });

  it('keeps state-changing routes behind a write scope', () => {
    // /estimate is a free calculation. /mcp only connects: every tool inside it calls one of the routes above,
    // which enforces its own scope, plan and spend rules (covered by mcp.test.ts).
    const FREE_POSTS = ['/sourcing/estimate', '/mcp'];
    const readWrites = actual.filter((r) => r.scope === 'read' && r.method !== 'GET' && !FREE_POSTS.some((p) => r.path.endsWith(p)));
    expect(readWrites).toEqual([]);
  });
});
