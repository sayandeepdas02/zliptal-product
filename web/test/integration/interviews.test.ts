import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { applyToJob } from '../helpers/apply';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { ApplicationModel } from '../../server/models/application.model';
import { mockOutbox } from '../../server/integrations';
import { processOnce } from '../../server/queue/drain';
import { CandidateModel } from '../../server/models/candidate.model';
import { EventModel } from '../../server/models/event.model';
import { InterviewModel } from '../../server/models/interview.model';
import { InterviewFeedbackModel } from '../../server/models/interview-feedback.model';
import { deleteCandidateHandler } from '../../server/queue/handlers/delete-candidate';
import { logger } from '../../server/utils/logger';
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

async function invite(owner: Awaited<ReturnType<typeof onboard>>, email: string, role: string) {
  await owner.as(request(app).post(`/api/v1/workspaces/${owner.workspaceId}/invites`).send({ email, role }) as any);
  while (await processOnce()) { /* drain */ }
  const sent = [...mockOutbox].reverse().find((e) => e.to === email);
  const token = sent!.text!.match(/\/accept-invite\/(\S+)/)![1];
  const userToken = await tokenFor(email);
  const accept = await request(app).post(`/api/v1/invites/${token}/accept`).set('Authorization', `Bearer ${userToken}`).send();
  return { token: userToken, userId: accept.body.data.member.userId as string };
}

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_interviews');
  await mongoose.connection.dropDatabase();
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('interviews, scorecards and feedback (integration)', () => {
  it('runs the schedule → feedback → review workflow with permissions and tenant isolation', async () => {
    const owner = await onboard('iv-owner@test.com', 'Ivco');
    const other = await onboard('iv-other@test.com', 'Otherco');
    const interviewer = await invite(owner, 'iv-viewer@test.com', 'viewer');
    const asInterviewer = (r: request.Test) => r.set('Authorization', `Bearer ${interviewer.token}`).set('X-Workspace-Id', owner.workspaceId);

    // Scorecard template.
    const sc = await owner.as(request(app).post('/api/v1/scorecards').send({ name: 'Engineering', attributes: [{ name: 'Coding' }, { name: 'Communication', description: 'Clarity' }] }) as any);
    expect(sc.status).toBe(201);
    const attrs = sc.body.data.attributes as Array<{ id: string; name: string }>;
    expect(attrs).toHaveLength(2);
    expect((await asInterviewer(request(app).post('/api/v1/scorecards').send({ name: 'x', attributes: [{ name: 'a' }] }) as any)).status).toBe(403);

    // Job + application.
    const job = await owner.as(request(app).post('/api/v1/jobs').send({ title: 'Engineer' }) as any);
    await owner.as(request(app).post(`/api/v1/jobs/${job.body.data.id}/publish`) as any);
    await applyToJob(app, owner.slug, job.body.data.slug, { name: 'Iv Candidate', email: 'ivcand@test.com', answers: '[]' }, PDF);
    const application = await ApplicationModel.findOne({ workspaceId: owner.workspaceId }).lean();
    const applicationId = String(application!._id);
    const when = new Date(Date.now() - 3600_000).toISOString(); // already happened → feedback due

    // Validation: interviewer must be a workspace member.
    const bad = await owner.as(request(app).post(`/api/v1/applications/${applicationId}/interviews`).send({ title: 'x', scheduledAt: when, interviewerIds: ['64b000000000000000000000'] }) as any);
    expect(bad.status).toBe(400);
    // Role: viewer cannot schedule.
    expect((await asInterviewer(request(app).post(`/api/v1/applications/${applicationId}/interviews`).send({ title: 'x', scheduledAt: when, interviewerIds: [interviewer.userId] }) as any)).status).toBe(403);

    // Schedule.
    const sched = await owner.as(request(app).post(`/api/v1/applications/${applicationId}/interviews`).send({
      title: 'Technical screen', type: 'TECHNICAL', scheduledAt: when, durationMinutes: 60, interviewerIds: [interviewer.userId], scorecardId: sc.body.data.id,
    }) as any);
    expect(sched.status).toBe(201);
    const interviewId = sched.body.data.id as string;
    expect(sched.body.data.scorecardAttributes).toHaveLength(2);
    expect(sched.body.data.interviewers[0].hasSubmitted).toBe(false);

    // The interviewer sees it in their inbox with feedback due, and got a notification.
    const mine = await asInterviewer(request(app).get('/api/v1/interviews/mine') as any);
    expect(mine.body.data).toHaveLength(1);
    expect(mine.body.data[0]).toMatchObject({ candidateName: 'Iv Candidate', jobTitle: 'Engineer', feedbackDue: true });
    const notes = await asInterviewer(request(app).get('/api/v1/notifications') as any);
    expect(JSON.stringify(notes.body.data)).toContain('You were added as an interviewer');

    // Feedback: owner is not assigned → 403; unknown attribute → 400; interviewer succeeds; re-submit edits.
    expect((await owner.as(request(app).post(`/api/v1/interviews/${interviewId}/feedback`).send({ recommendation: 'YES' }) as any)).status).toBe(403);
    expect((await asInterviewer(request(app).post(`/api/v1/interviews/${interviewId}/feedback`).send({ recommendation: 'YES', ratings: [{ attributeId: 'nope', rating: 3 }] }) as any)).status).toBe(400);
    const fb = await asInterviewer(request(app).post(`/api/v1/interviews/${interviewId}/feedback`).send({
      recommendation: 'YES', summary: 'Solid', ratings: [{ attributeId: attrs[0].id, rating: 4, note: 'Great' }, { attributeId: attrs[1].id, rating: 3 }],
    }) as any);
    expect(fb.status).toBe(201);
    expect(fb.body.data.ratings[0].attributeName).toBe('Coding');
    await asInterviewer(request(app).post(`/api/v1/interviews/${interviewId}/feedback`).send({ recommendation: 'STRONG_YES', ratings: [] }) as any);

    // Aggregated view for the recruiter: one row (edited, not duplicated), summary computed.
    const review = await owner.as(request(app).get(`/api/v1/applications/${applicationId}/feedback`) as any);
    expect(review.body.data.feedback).toHaveLength(1);
    expect(review.body.data.summary).toMatchObject({ total: 1, averageScore: 4, pendingCount: 0 });
    expect(review.body.data.summary.byRecommendation.STRONG_YES).toBe(1);
    const afterMine = await asInterviewer(request(app).get('/api/v1/interviews/mine') as any);
    expect(afterMine.body.data[0].feedbackDue).toBe(false);

    // Reschedule, then cancel; cancelled interviews reject edits and feedback and leave the inbox.
    const later = new Date(Date.now() + 86400_000).toISOString();
    const moved = await owner.as(request(app).patch(`/api/v1/interviews/${interviewId}`).send({ scheduledAt: later }) as any);
    expect(moved.status).toBe(200);
    const cancelled = await owner.as(request(app).patch(`/api/v1/interviews/${interviewId}`).send({ status: 'CANCELLED' }) as any);
    expect(cancelled.body.data.status).toBe('CANCELLED');
    expect((await owner.as(request(app).patch(`/api/v1/interviews/${interviewId}`).send({ title: 'again' }) as any)).status).toBe(400);
    expect((await asInterviewer(request(app).post(`/api/v1/interviews/${interviewId}/feedback`).send({ recommendation: 'NO' }) as any)).status).toBe(400);
    expect((await asInterviewer(request(app).get('/api/v1/interviews/mine') as any)).body.data).toHaveLength(0);

    // Tenant isolation: another workspace cannot see or touch any of it.
    expect((await other.as(request(app).patch(`/api/v1/interviews/${interviewId}`).send({ title: 'hack' }) as any)).status).toBe(404);
    expect((await other.as(request(app).get(`/api/v1/applications/${applicationId}/interviews`) as any)).status).toBe(404);
    expect((await other.as(request(app).get(`/api/v1/applications/${applicationId}/feedback`) as any)).status).toBe(404);
    expect((await other.as(request(app).get('/api/v1/scorecards') as any)).body.data).toHaveLength(0);
    expect((await other.as(request(app).delete(`/api/v1/scorecards/${sc.body.data.id}`) as any)).status).toBe(404);

    // Deleting a scorecard keeps the interview's snapshot.
    expect((await owner.as(request(app).delete(`/api/v1/scorecards/${sc.body.data.id}`) as any)).status).toBe(204);
    const list = await owner.as(request(app).get(`/api/v1/applications/${applicationId}/interviews`) as any);
    expect(list.body.data[0].scorecardId).toBeNull();
    expect(list.body.data[0].scorecardAttributes).toHaveLength(2);
  });

  it('records timeline events, requires interviewers to have job access, and is erased with the candidate (GDPR)', async () => {
    const owner = await onboard('iv2-owner@test.com', 'Ivtwo');
    const ok = await invite(owner, 'iv2-in@test.com', 'recruiter');
    const out = await invite(owner, 'iv2-out@test.com', 'recruiter');

    const job = await owner.as(request(app).post('/api/v1/jobs').send({ title: 'Designer' }) as any);
    const jobId = job.body.data.id as string;
    await owner.as(request(app).post(`/api/v1/jobs/${jobId}/publish`) as any);
    await applyToJob(app, owner.slug, job.body.data.slug, { name: 'Erase Me', email: 'erase@test.com', answers: '[]' }, PDF);
    const application = await ApplicationModel.findOne({ workspaceId: owner.workspaceId }).lean();
    const applicationId = String(application!._id);
    const when = new Date(Date.now() + 3600_000).toISOString();

    // Restrict the job to one recruiter: assigning the excluded one is rejected, the included one works.
    expect((await owner.as(request(app).put(`/api/v1/jobs/${jobId}/access`).send({ restrictedTo: [ok.userId] }) as any)).status).toBe(200);
    const rejected = await owner.as(request(app).post(`/api/v1/applications/${applicationId}/interviews`).send({ title: 'Panel', scheduledAt: when, interviewerIds: [out.userId] }) as any);
    expect(rejected.status).toBe(400);
    const sched = await owner.as(request(app).post(`/api/v1/applications/${applicationId}/interviews`).send({ title: 'Panel', scheduledAt: when, interviewerIds: [ok.userId] }) as any);
    expect(sched.status).toBe(201);
    const interviewId = sched.body.data.id as string;
    // Reassigning to the excluded one is rejected on update too.
    expect((await owner.as(request(app).patch(`/api/v1/interviews/${interviewId}`).send({ interviewerIds: [out.userId] }) as any)).status).toBe(400);

    const asOk = (r: request.Test) => r.set('Authorization', `Bearer ${ok.token}`).set('X-Workspace-Id', owner.workspaceId);
    expect((await asOk(request(app).post(`/api/v1/interviews/${interviewId}/feedback`).send({ recommendation: 'YES', summary: 'about Erase Me' }) as any)).status).toBe(201);
    await owner.as(request(app).patch(`/api/v1/interviews/${interviewId}`).send({ scheduledAt: new Date(Date.now() + 7200_000).toISOString() }) as any);
    await owner.as(request(app).patch(`/api/v1/interviews/${interviewId}`).send({ status: 'COMPLETED' }) as any);

    // Timeline shows the interview lifecycle.
    const timeline = await owner.as(request(app).get(`/api/v1/applications/${applicationId}/timeline`) as any);
    const types = (timeline.body.data as Array<{ type: string }>).map((e) => e.type);
    expect(types).toEqual(expect.arrayContaining(['interview.scheduled', 'interview.feedback_submitted', 'interview.rescheduled', 'interview.completed']));

    // GDPR full erasure removes the interviews and the feedback about the candidate.
    expect(await InterviewModel.countDocuments({ applicationId })).toBe(1);
    expect(await InterviewFeedbackModel.countDocuments({ applicationId })).toBe(1);
    await deleteCandidateHandler(
      { workspaceId: owner.workspaceId, candidateId: String(application!.candidateId), gdprRequestId: '' },
      { jobId: 'test', attempts: 1, logger },
    );
    expect(await CandidateModel.countDocuments({ _id: application!.candidateId })).toBe(0);
    expect(await InterviewModel.countDocuments({ applicationId })).toBe(0);
    expect(await InterviewFeedbackModel.countDocuments({ applicationId })).toBe(0);
    expect(await EventModel.countDocuments({ type: 'interview.scheduled' })).toBeGreaterThan(0); // event log is append-only history
  });
});
