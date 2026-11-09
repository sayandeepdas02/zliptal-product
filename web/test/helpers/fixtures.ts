import request from 'supertest';
import type { RequestListener } from 'node:http';
import { activateSubscription } from '../integration/helpers/activate-subscription';

export const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n', 'latin1');

export async function tokenFor(app: RequestListener, email: string, name?: string): Promise<string> {
  const res = await request(app).post('/api/v1/auth/test-token').send({ email, name });
  return res.body.data.token as string;
}

/** Onboards a fresh workspace for `token`, activates a subscription and returns a header-setting helper. */
export async function workspaceFor(app: RequestListener, token: string, company: string, plan: 'PRO' | 'MAX' = 'PRO') {
  const onboard = await request(app)
    .post('/api/v1/workspaces/onboarding')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Tester', company });
  const workspaceId = onboard.body.data.id as string;
  const slug = onboard.body.data.slug as string;
  await activateSubscription(workspaceId, plan);
  const ws = (r: request.Test) => r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);
  return { workspaceId, slug, ws };
}

/** Creates and publishes a job; returns its ids. */
export async function publishedJob(app: RequestListener, ws: (r: request.Test) => request.Test, title = 'Backend Engineer') {
  const created = await ws(request(app).post('/api/v1/jobs').send({ title, skills: [{ name: 'Node.js', required: true }] }));
  const jobId = created.body.data.id as string;
  const jobSlug = created.body.data.slug as string;
  await ws(request(app).post(`/api/v1/jobs/${jobId}/publish`));
  return { jobId, jobSlug };
}
