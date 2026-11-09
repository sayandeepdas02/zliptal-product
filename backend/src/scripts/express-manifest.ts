/**
 * One-off: emit a manifest of every Express endpoint with its *effective ordered guard chain*,
 * computed from the live router stack (so router-level `use()` guards and their registration
 * order are captured exactly). The Next.js route files are generated from this manifest and a
 * parity test keeps it honest. Removed together with backend/ once the migration lands.
 *
 *   cd backend && NODE_ENV=test npx tsx src/scripts/express-manifest.ts
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import fs from 'node:fs';
import path from 'node:path';
import Module from 'node:module';

const root = path.resolve(__dirname, '..', '..', '..');
const shared = require('../../../web/lib/shared');

function nameOfSchema(schema: unknown): string {
  for (const [k, v] of Object.entries(shared)) if (v === schema) return k;
  return 'INLINE_SCHEMA';
}
const tag = <T extends object>(fn: T, meta: Record<string, unknown>): T => {
  (fn as any).__guard = meta;
  return fn;
};

// Intercept the middleware modules BEFORE the routes load them (tsx/esbuild exports are getters,
// so reassigning exports is impossible; a require-time Proxy is not).
const origRequire = (Module.prototype as any).require;
const wrapped = new Map<string, any>();
(Module.prototype as any).require = function (id: string) {
  const mod = origRequire.apply(this, arguments);
  const resolved = Module._resolveFilename(id, this);
  const base = path.basename(resolved).replace(/\.(ts|js)$/, '');
  if (!resolved.includes(`${path.sep}backend${path.sep}src${path.sep}middleware${path.sep}`)) return mod;
  if (wrapped.has(resolved)) return wrapped.get(resolved);
  let proxy = mod;
  if (base === 'auth') {
    for (const n of ['authenticate', 'resolveWorkspace', 'requireWorkspace', 'requireActiveSubscription', 'requireJobAccess', 'requireApplicationJobAccess']) {
      tag(mod[n], { kind: n });
    }
    proxy = new Proxy(mod, {
      get(t, p) {
        if (p === 'requireRole') return (min: string) => tag(t.requireRole(min), { kind: 'requireRole', arg: min });
        if (p === 'requireFeature') return (f: string) => tag(t.requireFeature(f), { kind: 'requireFeature', arg: f });
        if (p === 'requirePlanFeature') return (f: string) => tag(t.requirePlanFeature(f), { kind: 'requirePlanFeature', arg: f });
        return t[p as any];
      },
    });
  } else if (base === 'validate') {
    proxy = new Proxy(mod, {
      get(t, p) {
        if (p === 'validateBody' || p === 'validateQuery' || p === 'validateParams') {
          return (schema: unknown) => tag(t[p as any](schema), { kind: p, schema: nameOfSchema(schema) });
        }
        return t[p as any];
      },
    });
  } else if (base === 'rate-limit') {
    for (const [n, fn] of Object.entries(mod)) if (typeof fn === 'function') tag(fn as any, { kind: 'rateLimit', name: n });
  } else if (base === 'upload') {
    for (const [n, fn] of Object.entries(mod)) if (typeof fn === 'function') tag(fn as any, { kind: 'upload', name: n });
  }
  wrapped.set(resolved, proxy);
  return proxy;
};

// Tag controller methods by name so each route's final handler is identifiable.
const controllersDir = path.join(root, 'backend/src/controllers');
for (const f of fs.readdirSync(controllersDir)) {
  const mod = require(path.join(controllersDir, f));
  for (const [exp, obj] of Object.entries(mod)) {
    if (obj && typeof obj === 'object') {
      for (const [m, fn] of Object.entries(obj as any)) {
        if (typeof fn === 'function') (fn as any).__ctrl = `${exp}.${m}`;
      }
    }
  }
}

const { apiRouter } = require('../routes');

type Entry = { kind: 'use' | 'route'; layer: any };
function flatten(router: any, out: Entry[] = []): Entry[] {
  for (const layer of router.stack) {
    if (layer.route) out.push({ kind: 'route', layer });
    else if (layer.handle && Array.isArray(layer.handle.stack)) {
      if (!layer.regexp.fast_slash) throw new Error('nested router mounted at a path; extend the script');
      flatten(layer.handle, out);
    } else out.push({ kind: 'use', layer });
  }
  return out;
}

const entries = flatten(apiRouter);
const concrete = (p: string) => p.replace(/:[A-Za-z0-9_]+/g, 'x');
const manifest: any[] = [];
const unknown: string[] = [];

entries.forEach((e, i) => {
  if (e.kind !== 'route') return;
  const route = e.layer.route;
  const p: string = route.path;
  const sample = concrete(p);
  const pre = entries
    .slice(0, i)
    .filter((x) => x.kind === 'use' && x.layer.match(sample))
    .map((x) => x.layer.handle);
  for (const h of route.stack) {
    const method = String(h.method).toUpperCase();
    const chain = [...pre, ...route.stack.filter((s: any) => s.method === h.method).map((s: any) => s.handle)];
    const guards: any[] = [];
    let controller: string | null = null;
    for (const fn of chain) {
      if (fn.__guard) guards.push(fn.__guard);
      else if (fn.__ctrl) controller = fn.__ctrl;
      else unknown.push(`${method} ${p}: untagged handler ${fn.name || '<anonymous>'}`);
    }
    manifest.push({ method, path: `/api/v1${p}`, guards, controller });
    break; // one entry per (route layer); multi-method routes are separate layers in Express
  }
});

manifest.sort((a, b) => (a.path === b.path ? a.method.localeCompare(b.method) : a.path.localeCompare(b.path)));
const out = path.join(root, 'web/test/fixtures/express-route-manifest.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({ routes: manifest.length, untagged: unknown.length }));
if (unknown.length) console.log(unknown.slice(0, 20).join('\n'));
const inline = manifest.filter((m) => m.guards.some((g: any) => g.schema === 'INLINE_SCHEMA'));
if (inline.length) console.log('INLINE schemas:', inline.map((m) => `${m.method} ${m.path}`).join(', '));
process.exit(0);
