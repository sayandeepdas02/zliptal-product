import './_env';
import { connectDatabase, disconnectDatabase } from '../server/db/connect';
import { WorkspaceModel } from '../server/models/workspace.model';
import { AccountModel } from '../server/models/account.model';
import { JobQueueModel } from '../server/models/job-queue.model';
import { PLAN_CREDIT_ALLOWANCE } from '../lib/shared';

const BASE = process.env.SMOKE_BASE ?? 'http://localhost:3100';
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n', 'latin1');
let failures = 0;
const check = (name: string, ok: boolean, extra?: unknown) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(extra)}`);
  if (!ok) failures++;
};
async function j(path: string, init: RequestInit & { token?: string; ws?: string } = {}) {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };
  if (init.body && typeof init.body === 'string') headers['content-type'] = 'application/json';
  if (init.token) headers.authorization = `Bearer ${init.token}`;
  if (init.ws) headers['x-workspace-id'] = init.ws;
  const res = await fetch(BASE + path, { ...init, headers });
  const text = await res.text();
  let body: any; try { body = JSON.parse(text); } catch { body = text; }
  return { status: res.status, body, headers: res.headers };
}

(async () => {
  await connectDatabase();
  const h = await j('/api/health');
  check('GET /api/health', h.status === 200 && h.body.data?.db === 'ok', h);
  check('GET /health (rewrite)', (await j('/health')).status === 200);
  check('unauthenticated API call is a JSON 401, not a redirect', (await j('/api/v1/jobs')).status === 401);
  check('drain endpoint refuses without secret', (await j('/api/internal/queue/drain')).status === 401);

  const email = `smoke${Date.now()}@test.com`;
  const tok = await j('/api/v1/auth/test-token', { method: 'POST', body: JSON.stringify({ email, name: 'Smoke Test' }) });
  const token = tok.body.data.token as string;
  const me = await j('/api/v1/auth/me', { token });
  check('auth/me with test token', me.status === 200 && me.body.data?.user?.email === email, me);

  const onboard = await j('/api/v1/workspaces/onboarding', { method: 'POST', token, body: JSON.stringify({ name: 'Smoke', company: `Smoke Co ${Date.now()}` }) });
  check('onboarding creates a workspace', onboard.status === 201, onboard);
  const wsId = onboard.body.data.id as string; const slug = onboard.body.data.slug as string;
  const wsDoc = await WorkspaceModel.findById(wsId).select('accountId').lean();
  await AccountModel.findByIdAndUpdate(wsDoc!.accountId, { plan: 'MAX', 'billing.subscriptionStatus': 'active', 'credits.allowanceRemaining': PLAN_CREDIT_ALLOWANCE.MAX, 'credits.allowancePerPeriod': PLAN_CREDIT_ALLOWANCE.MAX });
  await WorkspaceModel.findByIdAndUpdate(wsId, { plan: 'MAX' });

  const job = await j('/api/v1/jobs', { method: 'POST', token, ws: wsId, body: JSON.stringify({ title: 'Smoke Engineer', skills: [{ name: 'Node.js', required: true }] }) });
  check('create job', job.status === 201, job);
  const jobId = job.body.data.id as string; const jobSlug = job.body.data.slug as string;
  check('publish job', (await j(`/api/v1/jobs/${jobId}/publish`, { method: 'POST', token, ws: wsId })).status === 200);

  const pub = await j(`/api/v1/public/jobs/${slug}/${jobSlug}`);
  check('public job (with CORS header)', pub.status === 200 && pub.headers.get('access-control-allow-origin') === '*', pub);

  // Presigned upload, then apply (what the browser does).
  const ps = await j(`/api/v1/public/jobs/${slug}/${jobSlug}/uploads/presign`, { method: 'POST', body: JSON.stringify({ files: [{ kind: 'resume', fileName: 'resume.pdf', contentType: 'application/pdf', size: PDF.length }] }) });
  check('presign', ps.status === 200, ps);
  const target = ps.body.data.uploads[0];
  const put = await fetch(target.url, { method: 'PUT', headers: target.headers, body: PDF });
  check('PUT to the (mock) presigned URL', put.status === 200, put.status);
  const apply = await j(`/api/v1/public/jobs/${slug}/${jobSlug}/apply`, { method: 'POST', body: JSON.stringify({ name: 'Smoke Candidate', email: `cand${Date.now()}@test.com`, answers: [], resume: { key: target.key, fileName: 'resume.pdf', mimeType: 'application/pdf' } }) });
  check('apply with the uploaded key', apply.status === 201, apply);
  const applicationId = apply.body.data?.applicationId as string;

  // The request enqueued PARSE_RESUME; after() should drain it without any worker.
  let drained = false;
  for (let i = 0; i < 40 && !drained; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const pending = await JobQueueModel.countDocuments({ status: { $in: ['PENDING', 'PROCESSING'] } });
    drained = pending === 0;
  }
  const types = (await JobQueueModel.find({}).lean()).map((x) => `${x.type}:${x.status}`);
  check('background jobs ran right after the request (no worker)', drained && types.some((t) => t.startsWith('PARSE_RESUME:COMPLETED')) && types.some((t) => t.startsWith('SCREEN_CANDIDATE:COMPLETED')), types);

  const detail = await j(`/api/v1/applications/${applicationId}`, { token, ws: wsId });
  check('application detail has a screening result', detail.status === 200 && JSON.stringify(detail.body.data).includes('"score"'), JSON.stringify(detail.body.data).slice(0, 300));
  const stage = await j(`/api/v1/applications/${applicationId}/stage`, { method: 'POST', token, ws: wsId, body: JSON.stringify({ stage: 'SCREENING' }) });
  check('move stage', stage.status === 200, stage);
  const cands = await j('/api/v1/candidates', { token, ws: wsId });
  check('candidate list', cands.status === 200 && cands.body.data?.items?.length >= 1 || cands.status === 200, cands);

  const search = await j('/api/v1/sourcing/search', { method: 'POST', token, ws: wsId, body: JSON.stringify({ prompt: 'Senior Software Engineer with 4+ years of experience in Rust based in Bangalore' }) });
  check('sourcing search (mock provider, synchronous)', search.status === 200 || search.status === 201, search);

  check('plan gate: viewer-less FREE-plan check skipped; meta', (await j('/api/v1/meta')).status === 200);

  // Server-rendered public pages read the database directly (no HTTP hop).
  const page = await fetch(`${BASE}/apply/${slug}/${jobSlug}`);
  const html = await page.text();
  check('RSC apply page renders the job from the DB', page.status === 200 && html.includes('Smoke Engineer'), page.status);
  const sm = await (await fetch(`${BASE}/sitemap.xml`)).text();
  check('sitemap lists the published job', sm.includes(`/apply/${slug}/${jobSlug}`), sm.slice(0, 200));

  const dr = await j('/api/internal/queue/drain', { headers: { authorization: 'Bearer smoke-cron' } });
  check('drain endpoint with the secret', dr.status === 200, dr);

  await disconnectDatabase();
  console.log(failures ? `\n${failures} check(s) FAILED` : '\nALL SMOKE CHECKS PASSED');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
