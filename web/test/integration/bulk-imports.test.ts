import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { ApplicationModel } from '../../server/models/application.model';
import { JobModel } from '../../server/models/job.model';
import { mockOutbox } from '../../server/integrations';
import { processOnce } from '../../server/queue/drain';
import { activateSubscription } from './helpers/activate-subscription';

const app = createTestApp();

async function tokenFor(email: string, name?: string) {
  const res = await request(app).post('/api/v1/auth/test-token').send({ email, name });
  return res.body.data.token as string;
}

async function onboard(email: string, company: string) {
  const token = await tokenFor(email, company);
  const res = await request(app).post('/api/v1/workspaces/onboarding').set('Authorization', `Bearer ${token}`).send({ name: company, company });
  const workspaceId = res.body.data.id as string;
  await activateSubscription(workspaceId);
  const as = (r: request.Test) => r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);
  return { token, workspaceId, as };
}

async function invite(owner: Awaited<ReturnType<typeof onboard>>, email: string, role: string) {
  await owner.as(request(app).post(`/api/v1/workspaces/${owner.workspaceId}/invites`).send({ email, role }) as any);
  while (await processOnce()) { /* drain */ }
  const sent = [...mockOutbox].reverse().find((e) => e.to === email);
  const inviteToken = sent!.text!.match(/\/accept-invite\/(\S+)/)![1];
  const userToken = await tokenFor(email);
  await request(app).post(`/api/v1/invites/${inviteToken}/accept`).set('Authorization', `Bearer ${userToken}`).send();
  return userToken;
}

async function drain() {
  while (await processOnce()) { /* run queued work */ }
}

const upload = (o: Awaited<ReturnType<typeof onboard>>, csv: string, fields: Record<string, string>) => {
  let r = o.as(request(app).post('/api/v1/bulk-imports') as any) as request.Test;
  for (const [k, v] of Object.entries(fields)) r = r.field(k, v);
  return r.attach('file', Buffer.from(csv), { filename: 'people.csv', contentType: 'text/csv' });
};

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_bulk_imports');
  await mongoose.connection.dropDatabase();
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('bulk import (integration)', () => {
  it('imports candidates into a chosen job, reports bad rows and never duplicates', async () => {
    const owner = await onboard('imp-owner@test.com', 'Impco');
    const job = await owner.as(request(app).post('/api/v1/jobs').send({ title: 'Engineer' }) as any);
    const jobId = job.body.data.id as string;
    const csv = 'Full Name,E-mail,Phone\nAda Lovelace,ada@test.com,111\nBad Row,not-an-email,222\nGrace Hopper,grace@test.com,333\n';

    // A job is required for candidate imports, and it must exist.
    expect((await upload(owner, csv, { entityType: 'candidate' })).status).toBe(400);
    expect((await upload(owner, csv, { entityType: 'candidate', jobId: String(new mongoose.Types.ObjectId()) })).status).toBe(404);

    const up = await upload(owner, csv, { entityType: 'candidate', jobId });
    expect(up.status).toBe(201);
    expect(up.body.data.headers).toEqual(['Full Name', 'E-mail', 'Phone']);
    const importId = up.body.data.bulkImport.id as string;
    expect(up.body.data.bulkImport.jobId).toBe(jobId);

    // Required fields and unknown targets are rejected.
    const bad = await owner.as(request(app).patch(`/api/v1/bulk-imports/${importId}/mapping`).send({ 'Full Name': 'name' }) as any);
    expect(bad.status).toBe(400);
    const unknown = await owner.as(request(app).patch(`/api/v1/bulk-imports/${importId}/mapping`).send({ 'Full Name': 'name', 'E-mail': 'email', Phone: 'ssn' }) as any);
    expect(unknown.status).toBe(400);

    const mapped = await owner.as(request(app).patch(`/api/v1/bulk-imports/${importId}/mapping`).send({ 'Full Name': 'name', 'E-mail': 'email', Phone: 'phone' }) as any);
    expect(mapped.status).toBe(200);
    await drain();
    const validated = (await owner.as(request(app).get(`/api/v1/bulk-imports/${importId}`) as any)).body.data;
    expect(validated).toMatchObject({ status: 'VALIDATED', totalRows: 3, validRows: 2, invalidRows: 1 });
    expect(validated.rowErrors[0].rowIndex).toBe(2);

    // Commit imports the two good rows as applications, quietly.
    const outboxBefore = mockOutbox.length;
    expect((await owner.as(request(app).post(`/api/v1/bulk-imports/${importId}/commit`) as any)).status).toBe(200);
    await drain();
    const done = (await owner.as(request(app).get(`/api/v1/bulk-imports/${importId}`) as any)).body.data;
    expect(done).toMatchObject({ status: 'COMPLETED', succeededRows: 2, failedRows: 1, hasErrorReport: true });
    expect(mockOutbox.length).toBe(outboxBefore);

    const apps = await ApplicationModel.find({ workspaceId: owner.workspaceId }).lean();
    expect(apps).toHaveLength(2);
    expect(apps.every((a) => a.source === 'IMPORT' && a.stage === 'APPLIED' && String(a.jobId) === jobId)).toBe(true);

    // They show up on the Candidates page.
    const list = await owner.as(request(app).get(`/api/v1/candidates?jobId=${jobId}`) as any);
    expect(list.body.data.items ?? list.body.data).toHaveLength(2);

    // The failed row is downloadable, and no further changes are possible.
    const report = await owner.as(request(app).get(`/api/v1/bulk-imports/${importId}/error-report`) as any);
    expect(report.body.data.url).toMatch(/^http/);
    expect((await owner.as(request(app).patch(`/api/v1/bulk-imports/${importId}/mapping`).send({ 'Full Name': 'name', 'E-mail': 'email' }) as any)).status).toBe(400);

    // Importing the same file again creates no duplicates.
    const again = await upload(owner, csv, { entityType: 'candidate', jobId });
    const againId = again.body.data.bulkImport.id as string;
    await owner.as(request(app).patch(`/api/v1/bulk-imports/${againId}/mapping`).send({ 'Full Name': 'name', 'E-mail': 'email', Phone: 'phone' }) as any);
    await drain();
    await owner.as(request(app).post(`/api/v1/bulk-imports/${againId}/commit`) as any);
    await drain();
    expect(await ApplicationModel.countDocuments({ workspaceId: owner.workspaceId })).toBe(2);
  });

  it('imports jobs as drafts, and keeps restricted jobs and other workspaces out of reach', async () => {
    const owner = await onboard('imp-jobs@test.com', 'Jobco');
    const csv = 'Title,Type,Mode,Seats\nBackend Engineer,full_time,remote,2\nQA,teapot,remote,1\n';
    const up = await upload(owner, csv, { entityType: 'job' });
    expect(up.status).toBe(201);
    const importId = up.body.data.bulkImport.id as string;
    await owner.as(request(app).patch(`/api/v1/bulk-imports/${importId}/mapping`).send({ Title: 'title', Type: 'employmentType', Mode: 'workMode', Seats: 'openings' }) as any);
    await drain();
    await owner.as(request(app).post(`/api/v1/bulk-imports/${importId}/commit`) as any);
    await drain();
    const done = (await owner.as(request(app).get(`/api/v1/bulk-imports/${importId}`) as any)).body.data;
    expect(done).toMatchObject({ status: 'COMPLETED', succeededRows: 1, failedRows: 1 });
    expect((await JobModel.findOne({ workspaceId: owner.workspaceId, title: 'Backend Engineer' }).lean())!.status).toBe('DRAFT');

    // A recruiter excluded from a restricted job cannot import candidates into it.
    const recruiter = await invite(owner, 'imp-recruiter@test.com', 'recruiter');
    const asRecruiter = (r: request.Test) => r.set('Authorization', `Bearer ${recruiter}`).set('X-Workspace-Id', owner.workspaceId);
    const job = await owner.as(request(app).post('/api/v1/jobs').send({ title: 'Secret role' }) as any);
    await JobModel.updateOne({ _id: job.body.data.id }, { restrictedTo: [new mongoose.Types.ObjectId()] });
    const blocked = await asRecruiter(request(app).post('/api/v1/bulk-imports') as any)
      .field('entityType', 'candidate')
      .field('jobId', job.body.data.id)
      .attach('file', Buffer.from('name,email\nA,a@test.com\n'), { filename: 'x.csv', contentType: 'text/csv' });
    expect(blocked.status).toBe(404);

    // Another workspace cannot read this import.
    const other = await onboard('imp-other@test.com', 'Otherco');
    expect((await other.as(request(app).get(`/api/v1/bulk-imports/${importId}`) as any)).status).toBe(404);
  });
});
