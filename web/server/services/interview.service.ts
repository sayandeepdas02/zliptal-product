import { randomBytes } from 'node:crypto';
import { Types } from 'mongoose';
import {
  RECOMMENDATIONS,
  RECOMMENDATION_SCORE,
  ROLE_RANK,
  type ApplicationFeedbackDto,
  type CreateScorecardInput,
  type FeedbackDto,
  type FeedbackSummaryDto,
  type InterviewDto,
  type MyInterviewDto,
  type Recommendation,
  type ScheduleInterviewInput,
  type ScorecardDto,
  type SubmitFeedbackInput,
  type UpdateInterviewInput,
  type UpdateScorecardInput,
} from '../../lib/shared';
import { ApplicationModel } from '../models/application.model';
import { CandidateModel } from '../models/candidate.model';
import { InterviewFeedbackModel } from '../models/interview-feedback.model';
import { InterviewModel } from '../models/interview.model';
import { JobModel } from '../models/job.model';
import { ScorecardTemplateModel } from '../models/scorecard-template.model';
import { UserModel } from '../models/user.model';
import { WorkspaceMemberModel } from '../models/workspace-member.model';
import type { Role } from '../../lib/shared';
import type { AuthContext } from '../types/auth-context';
import { badRequest, forbidden, notFound } from '../utils/errors';
import { bypassesJobAccess, isJobAccessible } from '../utils/job-access';
import { eventBus } from '../events/event-bus';
import { auditService } from './audit.service';
import { notificationService } from './notification.service';

const MAX_SCORECARDS = 50;
const newAttrId = () => `a_${randomBytes(4).toString('hex')}`;

function toScorecardDto(t: any): ScorecardDto {
  return {
    id: String(t._id),
    name: t.name,
    description: t.description ?? '',
    attributes: (t.attributes ?? []).map((a: any) => ({ id: a.id, name: a.name, description: a.description ?? '' })),
    createdAt: new Date(t.createdAt).toISOString(),
    updatedAt: new Date(t.updatedAt).toISOString(),
  };
}

function normalizeAttributes(attrs: NonNullable<CreateScorecardInput['attributes']>) {
  const seen = new Set<string>();
  return attrs.map((a) => {
    let id = a.id ?? newAttrId();
    if (seen.has(id)) id = newAttrId();
    seen.add(id);
    return { id, name: a.name, description: a.description ?? '' };
  });
}

async function memberUsers(workspaceId: string, userIds: string[]) {
  const unique = Array.from(new Set(userIds));
  if (unique.some((id) => !Types.ObjectId.isValid(id))) throw badRequest('Invalid interviewer id');
  const members = await WorkspaceMemberModel.find({ workspaceId, userId: { $in: unique } }).lean();
  if (members.length !== unique.length) throw badRequest('Every interviewer must be a member of this workspace');
  const users = await UserModel.find({ _id: { $in: unique } }).select('name email').lean();
  return { unique, users };
}

async function toInterviewDtos(interviews: any[]): Promise<InterviewDto[]> {
  if (!interviews.length) return [];
  const userIds = Array.from(new Set(interviews.flatMap((i) => i.interviewerIds.map(String))));
  const users = await UserModel.find({ _id: { $in: userIds } }).select('name email').lean();
  const userById = new Map(users.map((u: any) => [String(u._id), u]));
  const submitted = await InterviewFeedbackModel.find({ interviewId: { $in: interviews.map((i) => i._id) } })
    .select('interviewId interviewerId')
    .lean();
  const done = new Set(submitted.map((f: any) => `${f.interviewId}:${f.interviewerId}`));
  return interviews.map((i) => ({
    id: String(i._id),
    applicationId: String(i.applicationId),
    candidateId: String(i.candidateId),
    jobId: String(i.jobId),
    title: i.title,
    type: i.type,
    status: i.status,
    scheduledAt: new Date(i.scheduledAt).toISOString(),
    durationMinutes: i.durationMinutes,
    location: i.location ?? '',
    notes: i.notes ?? '',
    scorecardId: i.scorecardId ? String(i.scorecardId) : null,
    scorecardName: i.scorecardName ?? null,
    scorecardAttributes: (i.scorecardAttributes ?? []).map((a: any) => ({ id: a.id, name: a.name, description: a.description ?? '' })),
    interviewers: i.interviewerIds.map((uid: any) => {
      const u: any = userById.get(String(uid));
      return { userId: String(uid), name: u?.name ?? 'Unknown', email: u?.email ?? '', hasSubmitted: done.has(`${i._id}:${uid}`) };
    }),
    createdAt: new Date(i.createdAt).toISOString(),
  }));
}

/** Loads an interview and verifies the caller may see its application (per-job restriction). */
async function loadInterview(auth: AuthContext, interviewId: string) {
  if (!Types.ObjectId.isValid(interviewId)) throw notFound('Interview not found');
  const interview = await InterviewModel.findOne({ _id: interviewId, workspaceId: auth.workspaceId });
  if (!interview) throw notFound('Interview not found');
  const app = await ApplicationModel.findOne({ _id: interview.applicationId, workspaceId: auth.workspaceId })
    .select('jobRestrictedTo')
    .lean();
  if (!app || !isJobAccessible(auth, app.jobRestrictedTo)) throw notFound('Interview not found');
  return interview;
}

/** Domain event → candidate timeline + customer webhooks. Failures are logged by the bus, never thrown here. */
function emitEvent(auth: AuthContext, type: Parameters<typeof eventBus.publish>[0]['type'], interview: any, payload: Record<string, unknown> = {}) {
  return eventBus.publish({
    workspaceId: auth.workspaceId!,
    type,
    entityType: 'interview',
    entityId: interview._id,
    applicationId: interview.applicationId,
    candidateId: interview.candidateId,
    actorId: auth.user.id,
    actorLabel: auth.user.name,
    payload: { title: interview.title, scheduledAt: new Date(interview.scheduledAt).toISOString(), ...payload },
  });
}

/**
 * An interviewer who cannot open the candidate (job restricted to other members) could never submit feedback,
 * so reject the assignment up front. Owners/admins always have access.
 */
async function assertInterviewersCanAccessJob(workspaceId: string, jobId: unknown, userIds: string[]) {
  const job = await JobModel.findOne({ _id: jobId, workspaceId }).select('restrictedTo').lean();
  const allowed = (job?.restrictedTo ?? []).map(String);
  if (!allowed.length) return;
  const members = await WorkspaceMemberModel.find({ workspaceId, userId: { $in: userIds } }).select('userId role').lean();
  const blocked = members.filter((m) => !bypassesJobAccess(m.role as Role) && !allowed.includes(String(m.userId)));
  if (blocked.length) throw badRequest('Every interviewer needs access to this job; add them to its access list first');
}

const canManage = (auth: AuthContext) => !!auth.role && ROLE_RANK[auth.role] >= ROLE_RANK.recruiter;

export const interviewService = {
  /* ---------- Scorecard templates ---------- */

  async listScorecards(workspaceId: string): Promise<ScorecardDto[]> {
    const rows = await ScorecardTemplateModel.find({ workspaceId }).sort({ name: 1 }).lean();
    return rows.map(toScorecardDto);
  },

  async createScorecard(workspaceId: string, userId: string, input: CreateScorecardInput): Promise<ScorecardDto> {
    if ((await ScorecardTemplateModel.countDocuments({ workspaceId })) >= MAX_SCORECARDS) {
      throw badRequest(`A workspace can have at most ${MAX_SCORECARDS} scorecards`);
    }
    const doc = await ScorecardTemplateModel.create({
      workspaceId,
      name: input.name,
      description: input.description ?? '',
      attributes: normalizeAttributes(input.attributes),
    });
    await auditService.log({ workspaceId, userId, action: 'scorecard.created', resourceType: 'scorecard', resourceId: String(doc._id), metadata: { name: doc.name } });
    return toScorecardDto(doc);
  },

  async updateScorecard(workspaceId: string, userId: string, id: string, input: UpdateScorecardInput): Promise<ScorecardDto> {
    if (!Types.ObjectId.isValid(id)) throw notFound('Scorecard not found');
    const patch: Record<string, unknown> = {};
    if (input.name !== undefined) patch.name = input.name;
    if (input.description !== undefined) patch.description = input.description;
    if (input.attributes) patch.attributes = normalizeAttributes(input.attributes);
    const doc = await ScorecardTemplateModel.findOneAndUpdate({ _id: id, workspaceId }, patch, { new: true });
    if (!doc) throw notFound('Scorecard not found');
    await auditService.log({ workspaceId, userId, action: 'scorecard.updated', resourceType: 'scorecard', resourceId: id });
    return toScorecardDto(doc);
  },

  async removeScorecard(workspaceId: string, userId: string, id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) throw notFound('Scorecard not found');
    const doc = await ScorecardTemplateModel.findOneAndDelete({ _id: id, workspaceId });
    if (!doc) throw notFound('Scorecard not found');
    // Interviews keep their snapshot; only the live link is dropped.
    await InterviewModel.updateMany({ workspaceId, scorecardId: id }, { $set: { scorecardId: null } });
    await auditService.log({ workspaceId, userId, action: 'scorecard.deleted', resourceType: 'scorecard', resourceId: id, metadata: { name: doc.name } });
  },

  /* ---------- Interviews ---------- */

  async listForApplication(workspaceId: string, applicationId: string): Promise<InterviewDto[]> {
    const rows = await InterviewModel.find({ workspaceId, applicationId }).sort({ scheduledAt: 1 }).lean();
    return toInterviewDtos(rows);
  },

  async schedule(auth: AuthContext, applicationId: string, input: ScheduleInterviewInput): Promise<InterviewDto> {
    const workspaceId = auth.workspaceId!;
    const app = await ApplicationModel.findOne({ _id: applicationId, workspaceId }).lean();
    if (!app) throw notFound('Application not found');
    if (app.status !== 'ACTIVE') throw badRequest('Interviews can only be scheduled for active applications');

    const { unique } = await memberUsers(workspaceId, input.interviewerIds);
    await assertInterviewersCanAccessJob(workspaceId, app.jobId, unique);
    let scorecard: any = null;
    if (input.scorecardId) {
      scorecard = Types.ObjectId.isValid(input.scorecardId)
        ? await ScorecardTemplateModel.findOne({ _id: input.scorecardId, workspaceId }).lean()
        : null;
      if (!scorecard) throw badRequest('Scorecard not found');
    }

    const interview = await InterviewModel.create({
      workspaceId,
      applicationId,
      candidateId: app.candidateId,
      jobId: app.jobId,
      title: input.title,
      type: input.type,
      scheduledAt: new Date(input.scheduledAt),
      durationMinutes: input.durationMinutes,
      location: input.location ?? '',
      notes: input.notes ?? '',
      interviewerIds: unique,
      scorecardId: scorecard?._id ?? null,
      scorecardName: scorecard?.name ?? null,
      scorecardAttributes: scorecard?.attributes ?? [],
      createdBy: auth.user.id,
    });

    await auditService.log({ workspaceId, userId: auth.user.id, action: 'interview.scheduled', resourceType: 'interview', resourceId: String(interview._id), metadata: { applicationId, title: input.title } });
    await emitEvent(auth, 'interview.scheduled', interview);
    await this.notifyInterviewers(workspaceId, unique.filter((id) => id !== auth.user.id), interview, 'You were added as an interviewer');
    return (await toInterviewDtos([interview.toObject()]))[0];
  },

  async update(auth: AuthContext, interviewId: string, input: UpdateInterviewInput): Promise<InterviewDto> {
    const workspaceId = auth.workspaceId!;
    const interview = await loadInterview(auth, interviewId);
    if (interview.status === 'CANCELLED') throw badRequest('A cancelled interview cannot be changed');
    if (interview.status === 'COMPLETED' && (input.scheduledAt || input.interviewerIds)) {
      throw badRequest('A completed interview cannot be rescheduled or reassigned');
    }

    let addedInterviewers: string[] = [];
    if (input.interviewerIds) {
      const { unique } = await memberUsers(workspaceId, input.interviewerIds);
      await assertInterviewersCanAccessJob(workspaceId, interview.jobId, unique);
      const before = new Set(interview.interviewerIds.map(String));
      addedInterviewers = unique.filter((id) => !before.has(id));
      interview.interviewerIds = unique as any;
    }
    const rescheduled = input.scheduledAt && new Date(input.scheduledAt).getTime() !== interview.scheduledAt.getTime();
    if (input.title !== undefined) interview.title = input.title;
    if (input.type !== undefined) interview.type = input.type;
    if (input.scheduledAt !== undefined) interview.scheduledAt = new Date(input.scheduledAt);
    if (input.durationMinutes !== undefined) interview.durationMinutes = input.durationMinutes;
    if (input.location !== undefined) interview.location = input.location;
    if (input.notes !== undefined) interview.notes = input.notes;
    if (input.status !== undefined) {
      if (input.status === 'SCHEDULED' && interview.status !== 'SCHEDULED') throw badRequest('An interview cannot return to scheduled');
      interview.status = input.status;
    }
    await interview.save();

    const action = input.status === 'CANCELLED' ? 'interview.cancelled' : input.status === 'COMPLETED' ? 'interview.completed' : rescheduled ? 'interview.rescheduled' : 'interview.updated';
    await auditService.log({ workspaceId, userId: auth.user.id, action, resourceType: 'interview', resourceId: interviewId });
    if (input.status === 'CANCELLED' || input.status === 'COMPLETED' || rescheduled) await emitEvent(auth, action as any, interview);
    const others = interview.interviewerIds.map(String).filter((id) => id !== auth.user.id);
    if (input.status === 'CANCELLED') await this.notifyInterviewers(workspaceId, others, interview, 'Interview cancelled');
    else if (rescheduled) await this.notifyInterviewers(workspaceId, others, interview, 'Interview rescheduled');
    else if (addedInterviewers.length) await this.notifyInterviewers(workspaceId, addedInterviewers.filter((id) => id !== auth.user.id), interview, 'You were added as an interviewer');
    return (await toInterviewDtos([interview.toObject()]))[0];
  },

  /** In-app notification to each interviewer; failures never block the interview operation. */
  async notifyInterviewers(workspaceId: string, userIds: string[], interview: any, headline: string) {
    await notificationService
      .notifyUsers(workspaceId, userIds, {
        type: 'interview',
        title: `${headline}: ${interview.title}`,
        body: new Date(interview.scheduledAt).toUTCString(),
        entityType: 'application',
        entityId: String(interview.applicationId),
      })
      .catch(() => undefined);
  },

  /** Interviews where the caller is an interviewer — upcoming first, with feedback-due flag. */
  async listMine(auth: AuthContext): Promise<MyInterviewDto[]> {
    const workspaceId = auth.workspaceId!;
    const rows = await InterviewModel.find({
      workspaceId,
      interviewerIds: new Types.ObjectId(auth.user.id),
      status: { $ne: 'CANCELLED' },
    })
      .sort({ scheduledAt: 1 })
      .limit(200)
      .lean();
    if (!rows.length) return [];
    const apps = await ApplicationModel.find({ _id: { $in: rows.map((r) => r.applicationId) } }).select('jobRestrictedTo').lean();
    const accessible = new Set(apps.filter((a) => isJobAccessible(auth, a.jobRestrictedTo)).map((a) => String(a._id)));
    const visible = rows.filter((r) => accessible.has(String(r.applicationId)));
    const dtos = await toInterviewDtos(visible);
    const [cands, jobs] = await Promise.all([
      CandidateModel.find({ _id: { $in: visible.map((r) => r.candidateId) } }).select('name').lean(),
      JobModel.find({ _id: { $in: visible.map((r) => r.jobId) } }).select('title').lean(),
    ]);
    const cName = new Map(cands.map((c: any) => [String(c._id), c.name]));
    const jTitle = new Map(jobs.map((j: any) => [String(j._id), j.title]));
    const now = Date.now();
    return dtos.map((d) => ({
      ...d,
      candidateName: cName.get(d.candidateId) ?? 'Candidate',
      jobTitle: jTitle.get(d.jobId) ?? 'Job',
      feedbackDue: new Date(d.scheduledAt).getTime() <= now && !d.interviewers.find((i) => i.userId === auth.user.id)?.hasSubmitted,
    }));
  },

  /* ---------- Feedback ---------- */

  async submitFeedback(auth: AuthContext, interviewId: string, input: SubmitFeedbackInput): Promise<FeedbackDto> {
    const workspaceId = auth.workspaceId!;
    const interview = await loadInterview(auth, interviewId);
    if (!interview.interviewerIds.some((id) => String(id) === auth.user.id)) {
      throw forbidden('Only an assigned interviewer can submit feedback for this interview');
    }
    if (interview.status === 'CANCELLED') throw badRequest('Feedback cannot be submitted for a cancelled interview');

    const attrIds = new Set((interview.scorecardAttributes ?? []).map((a) => a.id));
    const seen = new Set<string>();
    for (const r of input.ratings) {
      if (!attrIds.has(r.attributeId)) throw badRequest(`Unknown scorecard attribute: ${r.attributeId}`);
      if (seen.has(r.attributeId)) throw badRequest('Each attribute can only be rated once');
      seen.add(r.attributeId);
    }

    const doc = await InterviewFeedbackModel.findOneAndUpdate(
      { interviewId: interview._id, interviewerId: auth.user.id },
      {
        $set: { ratings: input.ratings, recommendation: input.recommendation, summary: input.summary ?? '', submittedAt: new Date() },
        $setOnInsert: { workspaceId, applicationId: interview.applicationId },
      },
      { upsert: true, new: true },
    );
    await auditService.log({ workspaceId, userId: auth.user.id, action: 'interview.feedback_submitted', resourceType: 'interview', resourceId: interviewId, metadata: { recommendation: input.recommendation } });
    await emitEvent(auth, 'interview.feedback_submitted', interview, { recommendation: input.recommendation });
    return (await this.toFeedbackDtos([doc.toObject()]))[0];
  },

  async toFeedbackDtos(rows: any[]): Promise<FeedbackDto[]> {
    if (!rows.length) return [];
    const [interviews, users] = await Promise.all([
      InterviewModel.find({ _id: { $in: rows.map((r) => r.interviewId) } }).select('title scorecardAttributes').lean(),
      UserModel.find({ _id: { $in: rows.map((r) => r.interviewerId) } }).select('name').lean(),
    ]);
    const iv = new Map(interviews.map((i: any) => [String(i._id), i]));
    const un = new Map(users.map((u: any) => [String(u._id), u.name]));
    return rows.map((r) => {
      const interview: any = iv.get(String(r.interviewId));
      const attrName = new Map((interview?.scorecardAttributes ?? []).map((a: any) => [a.id, a.name]));
      return {
        id: String(r._id),
        interviewId: String(r.interviewId),
        interviewTitle: interview?.title ?? 'Interview',
        applicationId: String(r.applicationId),
        interviewerId: String(r.interviewerId),
        interviewerName: un.get(String(r.interviewerId)) ?? 'Unknown',
        ratings: (r.ratings ?? []).map((x: any) => ({ attributeId: x.attributeId, attributeName: attrName.get(x.attributeId) ?? x.attributeId, rating: x.rating, note: x.note ?? '' })),
        recommendation: r.recommendation,
        summary: r.summary ?? '',
        submittedAt: new Date(r.submittedAt).toISOString(),
      };
    });
  },

  /**
   * Recruiters+ see every interviewer's feedback; viewers (interview-only collaborators) see their own only,
   * so panel feedback stays independent until a recruiter reviews it.
   */
  async feedbackForApplication(auth: AuthContext, applicationId: string): Promise<ApplicationFeedbackDto> {
    const workspaceId = auth.workspaceId!;
    const all = await InterviewFeedbackModel.find({ workspaceId, applicationId }).sort({ submittedAt: -1 }).lean();
    const rows = canManage(auth) ? all : all.filter((f) => String(f.interviewerId) === auth.user.id);
    const interviews = await InterviewModel.find({ workspaceId, applicationId, status: { $ne: 'CANCELLED' } }).select('interviewerIds').lean();
    const submitted = new Set(all.map((f) => `${f.interviewId}:${f.interviewerId}`));
    let pendingCount = 0;
    for (const i of interviews) for (const u of i.interviewerIds) if (!submitted.has(`${i._id}:${u}`)) pendingCount++;
    return { feedback: await this.toFeedbackDtos(rows), summary: summarize(rows, pendingCount) };
  },
};

export function summarize(rows: Array<{ recommendation: string }>, pendingCount: number): FeedbackSummaryDto {
  const byRecommendation = Object.fromEntries(RECOMMENDATIONS.map((r) => [r, 0])) as Record<Recommendation, number>;
  let sum = 0;
  for (const r of rows) {
    byRecommendation[r.recommendation as Recommendation]++;
    sum += RECOMMENDATION_SCORE[r.recommendation as Recommendation];
  }
  return {
    total: rows.length,
    byRecommendation,
    averageScore: rows.length ? Math.round((sum / rows.length) * 100) / 100 : null,
    pendingCount,
  };
}
