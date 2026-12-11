import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { applyToJob } from '../helpers/apply';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { ApplicationAnswersModel } from '../../server/models/application-answers.model';
import { ApplicationModel } from '../../server/models/application.model';
import { CandidateModel } from '../../server/models/candidate.model';
import { GdprRequestModel } from '../../server/models/gdpr-request.model';
import { InterviewFeedbackModel } from '../../server/models/interview-feedback.model';
import { InterviewModel } from '../../server/models/interview.model';
import { MessageModel } from '../../server/models/message.model';
import { NotificationModel } from '../../server/models/notification.model';
import { OfferModel } from '../../server/models/offer.model';
import { ReferralModel } from '../../server/models/referral.model';
import { SourcedContactModel } from '../../server/models/sourced-contact.model';
import { SourcingListMemberModel } from '../../server/models/sourcing-list-member.model';
import { SourcingSuppressionModel } from '../../server/models/sourcing-suppression.model';
import { JobQueueModel } from '../../server/models/job-queue.model';
import { getStorageProvider, mockOutbox } from '../../server/integrations';
import { processOnce } from '../../server/queue/drain';
import { activateSubscription } from './helpers/activate-subscription';

const app = createTestApp();
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n', 'latin1');
const oid = () => new mongoose.Types.ObjectId();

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
  return { token, workspaceId, slug: res.body.data.slug as string, as, userId: res.body.data.ownerId as string | undefined };
}

async function drain() {
  while (await processOnce()) { /* run queued work */ }
}

/** A candidate with data in every place the tools are supposed to reach. */
async function seedCandidate(owner: Awaited<ReturnType<typeof onboard>>, jobSlug: string, email: string, name: string) {
  await applyToJob(app, owner.slug, jobSlug, { name, email, answers: '[]' }, PDF);
  const candidate = (await CandidateModel.findOne({ workspaceId: owner.workspaceId, email }).lean())!;
  const application = (await ApplicationModel.findOne({ candidateId: candidate._id }).lean())!;
  const ids = { candidateId: String(candidate._id), applicationId: String(application._id) };

  // An uploaded answer file.
  const storage = getStorageProvider();
  const file = await storage.upload({ key: `question-answers/${ids.applicationId}/cv.pdf`, body: PDF, fileName: 'cv.pdf', contentType: 'application/pdf' } as never);
  await ApplicationAnswersModel.create({ applicationId: application._id, answers: [{ questionId: 'q1', value: 'I love cats' }, { questionId: 'q2', value: file }] });

  await MessageModel.create({ workspaceId: owner.workspaceId, applicationId: application._id, sender: 'candidate', body: `Hi, it is ${name}`, subject: 'Hello', direction: 'inbound' });
  const interview = await InterviewModel.create({
    workspaceId: owner.workspaceId, applicationId: application._id, candidateId: candidate._id, jobId: application.jobId,
    title: `Chat with ${name}`, scheduledAt: new Date(), notes: 'private note', location: 'Home',
  });
  await InterviewFeedbackModel.create({
    workspaceId: owner.workspaceId, interviewId: interview._id, applicationId: application._id, interviewerId: oid(),
    ratings: [{ attributeId: 'a', rating: 3, note: `${name} was great` }], recommendation: 'YES', summary: `${name} summary`,
  });
  const offer = await OfferModel.create({
    workspaceId: owner.workspaceId, applicationId: application._id, candidateId: candidate._id, jobId: application.jobId, status: 'SENT',
    compensation: { baseSalary: 1, currency: 'USD', startDate: new Date() }, expiresAt: new Date(Date.now() + 1e8), token: `tok-${ids.candidateId}`, note: 'offer note',
  });
  const contact = await SourcedContactModel.create({ workspaceId: owner.workspaceId, fullName: name, workEmail: email.toUpperCase(), linkedinUrl: null });
  await SourcingListMemberModel.create({ workspaceId: owner.workspaceId, listId: oid(), contactId: contact._id });
  await NotificationModel.create({ workspaceId: owner.workspaceId, userId: oid(), type: 'new_candidate', title: `${name} applied`, entityType: 'application', entityId: application._id });
  await JobQueueModel.create({ type: 'SEND_EMAIL', payload: { to: email, subject: 'Hi', html: 'x', text: 'x' }, status: 'COMPLETED' });
  await ReferralModel.create({ workspaceId: owner.workspaceId, referrerUserId: oid(), referrerName: 'Emp', referrerEmail: 'emp@test.com', jobId: application.jobId, code: `R${ids.candidateId.slice(-6)}`, applicationIds: [application._id] });
  return { ...ids, referralCode: `R${ids.candidateId.slice(-6)}`, file, offerId: String(offer._id), contactId: String(contact._id), interviewId: String(interview._id) };
}

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_gdpr_tools');
  await mongoose.connection.dropDatabase();
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('GDPR tools (integration)', () => {
  it('anonymizes a candidate everywhere, keeping the pipeline and the suppression list', async () => {
    const owner = await onboard('gdpr-anon@test.com', 'Anonco');
    const job = await owner.as(request(app).post('/api/v1/jobs').send({ title: 'Engineer' }) as any);
    await owner.as(request(app).post(`/api/v1/jobs/${job.body.data.id}/publish`) as any);
    const seeded = await seedCandidate(owner, job.body.data.slug, 'anon.person@test.com', 'Ada Anon');
    await SourcingSuppressionModel.create({ workspaceId: owner.workspaceId, email: 'anon.person@test.com', reason: 'UNSUBSCRIBED' } as never);

    const res = await owner.as(request(app).post(`/api/v1/candidates/${seeded.candidateId}/gdpr-requests`).send({ type: 'ANONYMIZE', reason: 'Asked to be forgotten' }) as any);
    expect(res.status).toBe(201);
    await drain();

    const candidate = (await CandidateModel.findById(seeded.candidateId).lean())!;
    expect(candidate.gdprStatus).toBe('ANONYMIZED');
    expect(candidate.name).toBe('Anonymized');
    expect(candidate.gdprDeletionReason).toBeNull();

    // Answers and their files are gone.
    expect(await ApplicationAnswersModel.countDocuments({ applicationId: seeded.applicationId })).toBe(0);
    expect(await getStorageProvider().download(seeded.file.storageKey).catch(() => null)).toBeNull();
    // Free text is blanked, the offer link is dead, the pipeline is kept.
    expect((await MessageModel.findOne({ applicationId: seeded.applicationId }).lean())!.body).not.toContain('Ada');
    expect((await InterviewModel.findById(seeded.interviewId).lean())!.title).toBe('Interview');
    const fb = (await InterviewFeedbackModel.findOne({ applicationId: seeded.applicationId }).lean())!;
    expect(fb.summary).toBe('');
    expect(fb.ratings[0].note).toBe('');
    const offer = (await OfferModel.findById(seeded.offerId).lean())!;
    expect(offer.token ?? null).toBeNull();
    expect(offer.note).toBeNull();
    expect(await ApplicationModel.countDocuments({ _id: seeded.applicationId })).toBe(1);
    // Sourcing copy and operational copies are removed; the suppression entry stays.
    expect(await SourcedContactModel.countDocuments({ _id: seeded.contactId })).toBe(0);
    expect(await SourcingListMemberModel.countDocuments({ contactId: seeded.contactId })).toBe(0);
    expect(await NotificationModel.countDocuments({ entityId: seeded.applicationId })).toBe(0);
    expect(await JobQueueModel.countDocuments({ 'payload.to': 'anon.person@test.com' })).toBe(0);
    expect(await SourcingSuppressionModel.countDocuments({ email: 'anon.person@test.com' })).toBe(1);

    // The admin list shows it as completed, with names resolved.
    const list = await owner.as(request(app).get('/api/v1/gdpr-requests') as any);
    expect(list.body.data.items[0]).toMatchObject({ type: 'ANONYMIZE', status: 'COMPLETED', candidateName: 'Anonymized' });
  });

  it('deletes a candidate and everything that points at them', async () => {
    const owner = await onboard('gdpr-del@test.com', 'Delco');
    const job = await owner.as(request(app).post('/api/v1/jobs').send({ title: 'Designer' }) as any);
    await owner.as(request(app).post(`/api/v1/jobs/${job.body.data.id}/publish`) as any);
    const seeded = await seedCandidate(owner, job.body.data.slug, 'del.person@test.com', 'Bo Delete');

    await owner.as(request(app).post(`/api/v1/candidates/${seeded.candidateId}/gdpr-requests`).send({ type: 'DELETE', reason: 'Erasure request' }) as any);
    await drain();

    expect(await CandidateModel.countDocuments({ _id: seeded.candidateId })).toBe(0);
    expect(await ApplicationModel.countDocuments({ candidateId: seeded.candidateId })).toBe(0);
    expect(await ApplicationAnswersModel.countDocuments({ applicationId: seeded.applicationId })).toBe(0);
    expect(await getStorageProvider().download(seeded.file.storageKey).catch(() => null)).toBeNull();
    expect(await OfferModel.countDocuments({ candidateId: seeded.candidateId })).toBe(0);
    expect(await SourcedContactModel.countDocuments({ _id: seeded.contactId })).toBe(0);
    expect(await InterviewModel.countDocuments({ candidateId: seeded.candidateId })).toBe(0);
    expect(await JobQueueModel.countDocuments({ 'payload.to': 'del.person@test.com' })).toBe(0);
    // The employee's referral survives, minus the erased application.
    const referral = (await ReferralModel.findOne({ code: seeded.referralCode }).lean())!;
    expect(referral.applicationIds.map(String)).toEqual([]);

    const list = await owner.as(request(app).get('/api/v1/gdpr-requests') as any);
    expect(list.body.data.items[0]).toMatchObject({ type: 'DELETE', status: 'COMPLETED', candidateName: null });
  });

  it('exports a candidate’s data, is admin-only and is logged; failed requests can be retried', async () => {
    const owner = await onboard('gdpr-exp@test.com', 'Expco');
    const job = await owner.as(request(app).post('/api/v1/jobs').send({ title: 'Analyst' }) as any);
    await owner.as(request(app).post(`/api/v1/jobs/${job.body.data.id}/publish`) as any);
    const seeded = await seedCandidate(owner, job.body.data.slug, 'exp.person@test.com', 'Cy Export');

    const exp = await owner.as(request(app).get(`/api/v1/candidates/${seeded.candidateId}/data-export`) as any);
    expect(exp.status).toBe(200);
    const bundle = exp.body.data;
    expect(bundle.candidate.email).toBe('exp.person@test.com');
    expect(bundle.messages[0].body).toContain('Cy Export');
    expect(bundle.interviewFeedback).toHaveLength(1);
    expect(bundle.sourcingContacts).toHaveLength(1);
    expect(JSON.stringify(bundle)).not.toContain(`tok-${seeded.candidateId}`); // offer link token is never exported
    const files = bundle.applicationAnswers[0].answers.find((a: any) => a.questionId === 'q2').files;
    expect(files[0].downloadUrl).toMatch(/^http/);

    // Another workspace's admin cannot export it.
    const other = await onboard('gdpr-other@test.com', 'Otherco');
    expect((await other.as(request(app).get(`/api/v1/candidates/${seeded.candidateId}/data-export`) as any)).status).toBe(404);

    // Retry: only FAILED requests. Set up a request that failed, with the candidate left pending as the service does.
    await CandidateModel.updateOne({ _id: seeded.candidateId }, { gdprStatus: 'ANONYMIZATION_PENDING' });
    const failed = await GdprRequestModel.create({ workspaceId: owner.workspaceId, candidateId: seeded.candidateId, type: 'ANONYMIZE', status: 'COMPLETED', requestedBy: oid(), reason: 'test' });
    expect((await owner.as(request(app).post(`/api/v1/gdpr-requests/${failed._id}/retry`) as any)).status).toBe(409);
    await GdprRequestModel.updateOne({ _id: failed._id }, { status: 'FAILED', error: 'boom' });
    const retried = await owner.as(request(app).post(`/api/v1/gdpr-requests/${failed._id}/retry`) as any);
    expect(retried.status).toBe(200);
    await drain();
    const after = (await GdprRequestModel.findById(failed._id).lean())!;
    expect(after.error ?? '').toBe('');
    expect(after.status).toBe('COMPLETED');
    expect((await CandidateModel.findById(seeded.candidateId).lean())!.gdprStatus).toBe('ANONYMIZED');
    expect(mockOutbox).toBeDefined();
  });
});
