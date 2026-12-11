import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { applyToJob } from '../helpers/apply';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { ApplicationModel } from '../../server/models/application.model';
import { OfferModel } from '../../server/models/offer.model';
import { mockOutbox } from '../../server/integrations';
import { processOnce } from '../../server/queue/drain';
import { activateSubscription } from './helpers/activate-subscription';

const app = createTestApp();
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n', 'latin1');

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
  return { token, workspaceId, slug: res.body.data.slug as string, as };
}

const future = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_offers');
  await mongoose.connection.dropDatabase();
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('offers (integration)', () => {
  it('creates, edits, sends, rescinds and expires offers', async () => {
    const owner = await onboard('offer-owner@test.com', 'Offerco');
    const job = await owner.as(request(app).post('/api/v1/jobs').send({ title: 'Engineer' }) as any);
    await owner.as(request(app).post(`/api/v1/jobs/${job.body.data.id}/publish`) as any);
    await applyToJob(app, owner.slug, job.body.data.slug, { name: 'Offer Candidate', email: 'offercand@test.com', answers: '[]' }, PDF);
    const application = await ApplicationModel.findOne({ workspaceId: owner.workspaceId }).lean();
    const applicationId = String(application!._id);
    const offersUrl = `/api/v1/applications/${applicationId}/offers`;
    const body = { baseSalary: 90000, currency: 'USD', startDate: future(30), expiresAt: future(7), note: 'Welcome' };

    // Validation: expiry must be in the future.
    const past = await owner.as(request(app).post(offersUrl).send({ ...body, expiresAt: new Date(Date.now() - 1000).toISOString() }) as any);
    expect(past.status).toBe(400);

    // Create a draft; a second open offer is a clean 409.
    const created = await owner.as(request(app).post(offersUrl).send(body) as any);
    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe('DRAFT');
    expect(created.body.data.link).toBeNull();
    const offerId = created.body.data.id as string;
    expect((await owner.as(request(app).post(offersUrl).send(body) as any)).status).toBe(409);

    // Edit while draft.
    const edited = await owner.as(request(app).patch(`/api/v1/offers/${offerId}`).send({ baseSalary: 95000 }) as any);
    expect(edited.status).toBe(200);
    expect(edited.body.data.compensation.baseSalary).toBe(95000);

    // Send: emails the candidate, exposes the link to recruiters, then editing is locked.
    const sent = await owner.as(request(app).post(`/api/v1/offers/${offerId}/send`) as any);
    expect(sent.status).toBe(200);
    expect(sent.body.data.status).toBe('SENT');
    expect(sent.body.data.link).toMatch(/\/offer\/\S+$/);
    while (await processOnce()) { /* drain */ }
    expect(mockOutbox.some((e) => e.to === 'offercand@test.com' && /offer/i.test(e.subject))).toBe(true);
    expect((await owner.as(request(app).patch(`/api/v1/offers/${offerId}`).send({ baseSalary: 1 }) as any)).status).toBe(409);

    // The candidate can open it.
    const token = sent.body.data.link.split('/offer/')[1];
    expect((await request(app).get(`/api/v1/public/offers/${token}`)).body.data.status).toBe('SENT');

    // Rescind (admin+): the link stops being offered and a new offer can be made.
    const rescinded = await owner.as(request(app).post(`/api/v1/offers/${offerId}/rescind`) as any);
    expect(rescinded.body.data.status).toBe('RESCINDED');
    expect(rescinded.body.data.link).toBeNull();
    const second = await owner.as(request(app).post(offersUrl).send(body) as any);
    expect(second.status).toBe(201);

    // A sent offer past its expiry reads as EXPIRED and no longer blocks a new offer.
    const secondId = second.body.data.id as string;
    await owner.as(request(app).post(`/api/v1/offers/${secondId}/send`) as any);
    await OfferModel.updateOne({ _id: secondId }, { expiresAt: new Date(Date.now() - 1000) });
    const listed = await owner.as(request(app).get(offersUrl) as any);
    expect(listed.body.data.find((o: any) => o.id === secondId).status).toBe('EXPIRED');
    expect((await owner.as(request(app).post(offersUrl).send(body) as any)).status).toBe(201);
  });

  it('keeps offers inside their workspace', async () => {
    const a = await onboard('offer-a@test.com', 'Aco');
    const b = await onboard('offer-b@test.com', 'Bco');
    const job = await a.as(request(app).post('/api/v1/jobs').send({ title: 'Designer' }) as any);
    await a.as(request(app).post(`/api/v1/jobs/${job.body.data.id}/publish`) as any);
    await applyToJob(app, a.slug, job.body.data.slug, { name: 'Iso Candidate', email: 'isocand@test.com', answers: '[]' }, PDF);
    const application = await ApplicationModel.findOne({ workspaceId: a.workspaceId }).lean();
    const res = await b.as(request(app).post(`/api/v1/applications/${String(application!._id)}/offers`).send({ baseSalary: 1, startDate: future(5), expiresAt: future(2) }) as any);
    expect(res.status).toBe(404);
  });
});
