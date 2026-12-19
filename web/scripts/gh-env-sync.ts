/**
 * Uploads a dotenv file to a GitHub Environment: secrets as encrypted secrets, everything else as
 * variables, split by the contract in cloudflare.env.ts. Values go to `gh` over stdin (never argv,
 * never printed); only names are shown.
 *
 *   npm run cf:env-sync -- --target staging    --env-file ~/secrets/staging.env [--dry-run]
 *   npm run cf:env-sync -- --target production --env-file ~/secrets/production.env
 *
 * Needs the GitHub CLI logged in with repo access (`gh auth status`). Keep the dotenv file outside the repo.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ALL_SECRETS, ALL_SETTINGS, BUILD_PUBLIC, DEPLOY_VARS } from '../cloudflare.env.ts';
import { parseDotenv } from './cf-deploy.ts';

const arg = (n: string) => {
  const i = process.argv.indexOf(`--${n}`);
  return i === -1 ? undefined : process.argv[i + 1];
};

const target = arg('target');
const file = arg('env-file');
const dry = process.argv.includes('--dry-run');
if ((target !== 'staging' && target !== 'production') || !file) {
  console.error('Usage: cf:env-sync --target staging|production --env-file <dotenv> [--dry-run]');
  process.exit(2);
}

const secretNames = new Set<string>([...ALL_SECRETS, 'CLOUDFLARE_API_TOKEN']);
const varNames = new Set<string>([...ALL_SETTINGS, ...BUILD_PUBLIC, ...DEPLOY_VARS, 'CLOUDFLARE_ACCOUNT_ID']);

const values = parseDotenv(readFileSync(resolve(file.replace(/^~(?=\/)/, process.env.HOME ?? '~')), 'utf8'));
const environment = `cf-${target}`;
const repo = spawnSync('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner'], { encoding: 'utf8' }).stdout.trim();
if (!repo) {
  console.error('Could not determine the repository: run inside the repo with `gh` logged in.');
  process.exit(1);
}

const unknown = Object.keys(values).filter((k) => !secretNames.has(k) && !varNames.has(k));
let failed = 0;
const done: string[] = [];
for (const [name, value] of Object.entries(values)) {
  if (!value || (!secretNames.has(name) && !varNames.has(name))) continue;
  const kind = secretNames.has(name) ? 'secret' : 'variable';
  if (!dry) {
    // `gh secret|variable set NAME` reads the value from stdin when --body is absent.
    const r = spawnSync('gh', [kind, 'set', name, '--env', environment, '--repo', repo], { input: value, encoding: 'utf8' });
    if (r.status !== 0) {
      failed++;
      console.error(`FAILED  ${kind} ${name}: ${(r.stderr || '').trim().split('\n')[0]}`);
      continue;
    }
  }
  done.push(`${kind === 'secret' ? 'secret  ' : 'variable'} ${name}`);
}
console.log(`${dry ? 'Would upload' : 'Uploaded'} to ${repo} / ${environment}:\n  ${done.join('\n  ') || '(nothing)'}`);
if (unknown.length) console.log(`\nIgnored (not in the contract, cloudflare.env.ts): ${unknown.join(', ')}`);
process.exit(failed ? 1 : 0);
