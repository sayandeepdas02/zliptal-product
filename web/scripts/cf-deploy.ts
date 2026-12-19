/**
 * Deploys the app to Cloudflare Workers with its secrets, and checks the environment contract.
 *
 *   npm run cf:deploy -- --target staging    [--env-file .dev.vars.staging] [--dry-run]
 *   npm run cf:deploy -- --target production [--env-file ...]
 *   npm run cf:check                          (contract only: no credentials needed)
 *
 * Values come from the process environment (CI) and, for local runs, a dotenv file; the process
 * environment wins. Nothing secret is printed, written to the repo, or left on disk: the secrets
 * file the Cloudflare CLI needs is created in a private temp directory and deleted afterwards.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import {
  ALL_SECRETS,
  ALL_SETTINGS,
  BUILD_PUBLIC,
  DEPLOY_VARS,
  OPTIONAL_SECRETS,
  OPTIONAL_SETTINGS,
  REQUIRED_SECRETS,
  REQUIRED_SETTINGS,
} from '../cloudflare.env';

const webDir = resolve(import.meta.dirname, '..');
const repoDir = resolve(webDir, '..');

export function parseDotenv(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[m[1]] = v;
  }
  return out;
}

/** Names the app reads (server/config/env.ts) that the contract must cover. */
function appEnvNames(): string[] {
  const src = readFileSync(join(webDir, 'server/config/env.ts'), 'utf8');
  const block = src.slice(src.indexOf('const envSchema'), src.indexOf('});', src.indexOf('const envSchema')));
  return [...block.matchAll(/^ {2}([A-Z][A-Z0-9_]+):/gm)].map((m) => m[1]);
}

/** Problems with the contract itself (no values involved). */
export function contractProblems(): string[] {
  const problems: string[] = [];
  const declared = new Set<string>([...ALL_SECRETS, ...ALL_SETTINGS]);
  // Read by the app but deliberately not deployable: NODE_ENV is set by the runtime, the test-token secret is dev-only.
  const exempt = new Set(['NODE_ENV', 'AUTH_TEST_TOKEN_SECRET']);
  for (const n of appEnvNames()) if (!declared.has(n) && !exempt.has(n)) problems.push(`server/config/env.ts reads ${n} but cloudflare.env.ts does not declare it`);
  const dupes = [...ALL_SECRETS, ...ALL_SETTINGS].filter((n, i, a) => a.indexOf(n) !== i);
  for (const n of new Set(dupes)) problems.push(`${n} is declared twice`);

  const wfPath = join(repoDir, '.github/workflows/deploy-cloudflare.yml');
  if (!existsSync(wfPath)) return [...problems, '.github/workflows/deploy-cloudflare.yml is missing'];
  const wf = readFileSync(wfPath, 'utf8');
  for (const n of ALL_SECRETS) if (!wf.includes(`${n}: \${{ secrets.${n} }}`)) problems.push(`deploy workflow does not pass secret ${n}`);
  for (const n of [...ALL_SETTINGS, ...BUILD_PUBLIC, ...DEPLOY_VARS]) if (!wf.includes(`${n}: \${{ vars.${n} }}`)) problems.push(`deploy workflow does not pass variable ${n}`);
  return problems;
}

const isTrue = (v?: string) => v === 'true' || v === '1';

/** Refuses to ship a production Worker that is configured like a test one. */
function productionProblems(env: Record<string, string | undefined>): string[] {
  const p: string[] = [];
  const must = (ok: boolean, msg: string) => ok || p.push(msg);
  must(env.DEPLOY_ENV === 'production', 'DEPLOY_ENV must be "production" (otherwise robots.txt blocks all crawlers)');
  must(/^https:\/\//.test(env.PUBLIC_APP_URL ?? ''), 'PUBLIC_APP_URL must be an https URL');
  must(!/localhost|127\.0\.0\.1|workers\.dev/.test(env.PUBLIC_APP_URL ?? ''), 'PUBLIC_APP_URL must be the real domain, not localhost or workers.dev');
  must(!/localhost|127\.0\.0\.1/.test(env.MONGODB_URI ?? ''), 'MONGODB_URI points at localhost');
  must((env.CLERK_SECRET_KEY ?? '').startsWith('sk_live_'), 'CLERK_SECRET_KEY must be a live key (sk_live_...)');
  must((env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '').startsWith('pk_live_'), 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY must be a live key (pk_live_...)');
  must(!isTrue(env.MOCK_EXTERNAL_SERVICES), 'MOCK_EXTERNAL_SERVICES must not be true in production');
  must(!isTrue(env.AUTH_ALLOW_TEST_TOKENS) && !isTrue(env.NEXT_PUBLIC_AUTH_ALLOW_TEST_TOKENS), 'test tokens must be off in production');
  must(env.AI_PROVIDER !== 'mock', 'AI_PROVIDER must not be "mock" in production');
  must((env.DODO_ENVIRONMENT ?? 'live_mode') === 'live_mode', 'DODO_ENVIRONMENT must be live_mode in production');
  must(!!env.CF_PLACEMENT_REGION, 'set CF_PLACEMENT_REGION to the Atlas cluster region (e.g. aws:ap-south-1): without it every request is slow');
  return p;
}

/**
 * A deploy never removes secrets it does not declare, so a value from an earlier deploy (for example a
 * test MOCK_EXTERNAL_SERVICES=true) would silently stay live. Delete every secret binding that is not in
 * this deploy's list. Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID; without them it only warns.
 */
async function pruneUndeclaredSecrets(env: NodeJS.ProcessEnv, declared: string[]): Promise<void> {
  const token = env.CLOUDFLARE_API_TOKEN;
  const account = env.CLOUDFLARE_ACCOUNT_ID;
  const worker = env.CF_WORKER_NAME || 'zliptal-web';
  if (!token || !account) {
    console.warn('Skipping the stale-secret check: set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID to enable it.');
    return;
  }
  const base = `https://api.cloudflare.com/client/v4/accounts/${account}/workers/scripts/${worker}`;
  const headers = { authorization: `Bearer ${token}` };
  const res = await fetch(`${base}/settings`, { headers });
  const body = (await res.json()) as { result?: { bindings?: { name: string; type: string }[] } };
  const stale = (body.result?.bindings ?? []).filter((b) => b.type === 'secret_text' && !declared.includes(b.name)).map((b) => b.name);
  for (const name of stale) {
    const r = await fetch(`${base}/secrets/${name}`, { method: 'DELETE', headers });
    console.log(`Removed stale secret ${name}: ${r.ok ? 'ok' : `failed (${r.status})`}`);
  }
  if (!stale.length) console.log('No stale secrets on the Worker.');
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : (process.argv[i + 1] ?? '');
}
const flag = (name: string) => process.argv.includes(`--${name}`);

async function main(): Promise<number> {
  const contract = contractProblems();
  if (flag('check')) {
    if (contract.length) {
      console.error(contract.map((l) => `  - ${l}`).join('\n'));
      return 1;
    }
    console.log(`Contract OK: ${ALL_SECRETS.length} secrets, ${ALL_SETTINGS.length} settings, ${BUILD_PUBLIC.length} build-time public values.`);
    return 0;
  }
  if (contract.length) {
    console.error('The deployment contract is out of sync:\n' + contract.map((l) => `  - ${l}`).join('\n'));
    return 1;
  }

  const target = arg('target');
  if (target !== 'staging' && target !== 'production') {
    console.error('Usage: cf-deploy --target staging|production [--env-file <dotenv>] [--dry-run] [--force] | --check');
    return 2;
  }
  const envFile = arg('env-file');
  const fromFile = envFile ? parseDotenv(readFileSync(resolve(envFile), 'utf8')) : {};
  // process.env wins over the file; empty strings count as unset.
  const env: Record<string, string | undefined> = { ...fromFile };
  for (const [k, v] of Object.entries(process.env)) if (v !== undefined && v !== '') env[k] = v;

  const missing = [...REQUIRED_SECRETS, ...REQUIRED_SETTINGS].filter((n) => !env[n]);
  if (missing.length) {
    console.error(`Missing required values: ${missing.join(', ')}`);
    return 1;
  }
  if (target === 'production') {
    const bad = productionProblems(env);
    if (bad.length) {
      console.error('Refusing to deploy to production:\n' + bad.map((l) => `  - ${l}`).join('\n'));
      return 1;
    }
  }

  const secrets: Record<string, string> = {};
  for (const n of [...REQUIRED_SECRETS, ...OPTIONAL_SECRETS]) if (env[n]) secrets[n] = env[n]!;
  const supplied = [...REQUIRED_SECRETS, ...OPTIONAL_SECRETS].filter((n) => secrets[n]);
  const settings = [...REQUIRED_SETTINGS, ...OPTIONAL_SETTINGS].filter((n) => env[n]);
  console.log(`Target: ${target}. Secrets: ${supplied.length}, settings: ${settings.length}, worker: ${env.CF_WORKER_NAME || 'zliptal-web'}.`);

  const dir = mkdtempSync(join(tmpdir(), 'cf-secrets-'));
  const file = join(dir, 'secrets.json');
  try {
    writeFileSync(file, JSON.stringify(secrets), { mode: 0o600 });
    const args = ['cf', 'deploy', '--secrets-file', file, ...(flag('dry-run') ? ['--dry-run'] : []), ...(flag('force') ? ['--force'] : []), ...(arg('message') ? ['--message', arg('message')!] : [])];
    // The build and the config read the settings (and NEXT_PUBLIC_* values) from the child's environment.
    const childEnv: NodeJS.ProcessEnv = { ...process.env };
    for (const n of [...ALL_SETTINGS, ...ALL_SECRETS, ...BUILD_PUBLIC, ...DEPLOY_VARS]) if (env[n]) childEnv[n] = env[n]!;
    // Before the deploy, so a stale secret cannot shadow a plain-text setting of the same name.
    if (!flag('dry-run')) await pruneUndeclaredSecrets(childEnv, Object.keys(secrets));
    const r = spawnSync('npx', args, { cwd: webDir, stdio: 'inherit', env: childEnv });
    return r.status ?? 1;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().then((code) => process.exit(code));
