import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { applyToJob } from '../helpers/apply';
import { PDF, publishedJob, tokenFor, workspaceFor } from '../helpers/fixtures';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { CandidateModel } from '../../server/models/candidate.model';
import { getStorageProvider } from '../../server/integrations';

const app = createTestApp();
let slug: string;
let jobSlug: string;
let base: string;

beforeAll(async () => {
  await connectDatabase();
  await mongoose.connection.dropDatabase();
  const token = await tokenFor(app, 'uploads@test.com');
  const w = await workspaceFor(app, token, 'Uploads Co');
  slug = w.slug;
  ({ jobSlug } = await publishedJob(app, w.ws));
  base = `/api/v1/public/jobs/${slug}/${jobSlug}`;
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

const presign = (files: unknown[]) => request(app).post(`${base}/uploads/presign`).send({ files });
const putTo = (target: { url: string; headers: Record<string, string> }, body: Buffer) => {
  const u = new URL(target.url);
  return request(app).put(`${u.pathname}${u.search}`).set(target.headers).send(body);
};

describe('presigned applicant uploads', () => {
  it('uploads straight to storage, then applies with the stored key', async () => {
    const res = await applyToJob(app, slug, jobSlug, { name: 'Pre Signed', email: 'presigned@test.com', answers: '[]' }, PDF);
    expect(res.status).toBe(201);
    const candidate = await CandidateModel.findOne({ email: 'presigned@test.com' }).lean();
    expect(candidate!.resume!.storageKey).toMatch(/^resumes\//);
    expect(candidate!.resume!.fileSize).toBe(PDF.length);
    // The pending object was moved out of the pending area.
    expect(await getStorageProvider().head((candidate!.resume as any).storageKey)).not.toBeNull();
  });

  it('refuses to presign a disallowed type or an oversized file', async () => {
    const wrongType = await presign([{ kind: 'resume', fileName: 'x.exe', contentType: 'application/x-msdownload', size: 100 }]);
    expect(wrongType.status).toBe(415);
    const tooBig = await presign([{ kind: 'resume', fileName: 'x.pdf', contentType: 'application/pdf', size: 11 * 1024 * 1024 }]);
    expect(tooBig.status).toBe(413);
    const twoResumes = await presign([
      { kind: 'resume', fileName: 'a.pdf', contentType: 'application/pdf', size: 10 },
      { kind: 'resume', fileName: 'b.pdf', contentType: 'application/pdf', size: 10 },
    ]);
    expect(twoResumes.status).toBe(400);
  });

  it('rejects an upload whose real content is not a resume (magic bytes)', async () => {
    const fake = Buffer.from('this is not a pdf at all, just text');
    const p = await presign([{ kind: 'resume', fileName: 'fake.pdf', contentType: 'application/pdf', size: fake.length }]);
    const target = p.body.data.uploads[0];
    expect((await putTo(target, fake)).status).toBe(200);
    const res = await request(app).post(`${base}/apply`).send({
      name: 'Fake', email: 'fake@test.com', answers: [], resume: { key: target.key, fileName: 'fake.pdf', mimeType: 'application/pdf' },
    });
    expect(res.status).toBe(415);
  });

  it('rejects an application that references a missing upload or another job\'s files', async () => {
    const missing = await request(app).post(`${base}/apply`).send({
      name: 'Missing', email: 'missing@test.com', answers: [],
      resume: { key: `pending/000000000000000000000000/000000000000000000000000/nope.pdf`, fileName: 'nope.pdf', mimeType: 'application/pdf' },
    });
    expect(missing.status).toBe(400);
    // A key pointing at an arbitrary stored object (outside this job's pending area) is refused too.
    const outside = await request(app).post(`${base}/apply`).send({
      name: 'Outside', email: 'outside@test.com', answers: [],
      resume: { key: 'resumes/other-tenant/secret.pdf', fileName: 'secret.pdf', mimeType: 'application/pdf' },
    });
    expect(outside.status).toBe(400);
  });

  it('rejects the mock upload URL with a bad signature', async () => {
    const p = await presign([{ kind: 'resume', fileName: 'a.pdf', contentType: 'application/pdf', size: PDF.length }]);
    const u = new URL(p.body.data.uploads[0].url);
    u.searchParams.set('sig', 'tampered');
    const res = await request(app).put(`${u.pathname}${u.search}`).set('Content-Type', 'application/pdf').send(PDF);
    expect(res.status).toBe(403);
  });
});
