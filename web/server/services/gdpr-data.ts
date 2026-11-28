import type { Types } from 'mongoose';
import { ApplicationAnswersModel } from '../models/application-answers.model';
import { ApplicationModel } from '../models/application.model';
import { CandidateModel } from '../models/candidate.model';
import { EventModel } from '../models/event.model';
import { InterviewFeedbackModel } from '../models/interview-feedback.model';
import { InterviewModel } from '../models/interview.model';
import { JobQueueModel } from '../models/job-queue.model';
import { MessageModel } from '../models/message.model';
import { NotificationModel } from '../models/notification.model';
import { OfferModel } from '../models/offer.model';
import { ReferralModel } from '../models/referral.model';
import { ScreeningResultModel } from '../models/screening-result.model';
import { SourcedContactModel } from '../models/sourced-contact.model';
import { SourcingCampaignRecipientModel } from '../models/sourcing-campaign-recipient.model';
import { SourcingListMemberModel } from '../models/sourcing-list-member.model';
import { WebhookDeliveryModel } from '../models/webhook-delivery.model';
import { getStorageProvider } from '../integrations';
import { logger } from '../utils/logger';

/**
 * Everything the GDPR tools touch beyond the candidate record itself. Both erasure handlers and the
 * subject-access export read from this one place, so "what counts as this person's data" is defined once.
 *
 * Deliberately kept: the `events` timeline and `audit_logs` (an operational record of what the workspace did),
 * and `sourcing_suppression` (so an erased person who opted out is never contacted again).
 */

type Id = Types.ObjectId | string;

export interface CandidateScope {
  workspaceId: string;
  candidateId: string;
  applicationIds: Id[];
  email: string | null;
  linkedinUrl: string | null;
}

export async function loadScope(workspaceId: string, candidateId: string): Promise<CandidateScope | null> {
  const candidate = await CandidateModel.findOne({ _id: candidateId, workspaceId }).select('email linkedinUrl').lean();
  if (!candidate) return null;
  const apps = await ApplicationModel.find({ candidateId, workspaceId }).select('_id').lean();
  return {
    workspaceId,
    candidateId,
    applicationIds: apps.map((a) => a._id),
    email: candidate.email ?? null,
    linkedinUrl: candidate.linkedinUrl ?? null,
  };
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const exactCi = (s: string) => new RegExp(`^${escapeRegex(s.trim())}$`, 'i');

/** Stored files referenced anywhere inside an answer's value (file and video uploads). */
function fileRefs(value: unknown, out: { storageKey: string; fileName?: string; mimeType?: string }[] = []) {
  if (Array.isArray(value)) value.forEach((v) => fileRefs(v, out));
  else if (value && typeof value === 'object') {
    const v = value as Record<string, unknown>;
    if (typeof v.storageKey === 'string') out.push({ storageKey: v.storageKey, fileName: v.fileName as string | undefined, mimeType: v.mimeType as string | undefined });
    else Object.values(v).forEach((x) => fileRefs(x, out));
  }
  return out;
}

/** Deletes application answers and the files they point to (uploads, video). */
export async function eraseAnswers(applicationIds: Id[]): Promise<number> {
  const docs = await ApplicationAnswersModel.find({ applicationId: { $in: applicationIds } }).lean();
  const storage = getStorageProvider();
  for (const doc of docs) {
    for (const ref of fileRefs(doc.answers)) {
      try {
        await storage.delete(ref.storageKey);
      } catch (err) {
        // A file that is already gone is fine; anything else must fail the request so it can be retried.
        if ((err as { code?: string }).code !== 'NotFound') throw err;
        logger.warn({ key: ref.storageKey }, 'answer file already absent');
      }
    }
  }
  const res = await ApplicationAnswersModel.deleteMany({ applicationId: { $in: applicationIds } });
  return res.deletedCount ?? 0;
}

/** Sourced contacts that are this person: same email, same LinkedIn, or converted into one of their applications. */
function contactFilter(scope: CandidateScope) {
  const or: Record<string, unknown>[] = [{ 'addedToJob.applicationId': { $in: scope.applicationIds } }];
  if (scope.email) or.push({ workEmail: exactCi(scope.email) }, { personalEmail: exactCi(scope.email) });
  if (scope.linkedinUrl) or.push({ linkedinUrl: exactCi(scope.linkedinUrl) });
  return { workspaceId: scope.workspaceId, $or: or };
}

/** Removes the person from sourcing: contact, list memberships and campaign recipient rows. The suppression list is kept on purpose. */
export async function eraseSourcing(scope: CandidateScope): Promise<number> {
  const contacts = await SourcedContactModel.find(contactFilter(scope)).select('_id').lean();
  const contactIds = contacts.map((c) => c._id);
  await SourcingListMemberModel.deleteMany({ workspaceId: scope.workspaceId, contactId: { $in: contactIds } });
  const recipientOr: Record<string, unknown>[] = [{ contactId: { $in: contactIds } }];
  if (scope.email) recipientOr.push({ email: scope.email.toLowerCase() });
  await SourcingCampaignRecipientModel.deleteMany({ workspaceId: scope.workspaceId, $or: recipientOr });
  await SourcedContactModel.deleteMany({ _id: { $in: contactIds } });
  return contactIds.length;
}

/** Copies of the person's data kept for operations: notifications, queued emails and webhook payloads. */
export async function purgeOperationalCopies(scope: CandidateScope): Promise<void> {
  const ids = [scope.candidateId, ...scope.applicationIds].map(String);
  await NotificationModel.deleteMany({ workspaceId: scope.workspaceId, entityId: { $in: [scope.candidateId, ...scope.applicationIds] } });
  const queueOr: Record<string, unknown>[] = [{ 'payload.candidateId': { $in: ids } }, { 'payload.applicationId': { $in: ids } }];
  if (scope.email) queueOr.push({ 'payload.to': exactCi(scope.email) });
  // Never touch the erasure jobs themselves.
  await JobQueueModel.deleteMany({ type: { $nin: ['DELETE_CANDIDATE', 'ANONYMIZE_CANDIDATE'] }, $or: queueOr });
  await WebhookDeliveryModel.deleteMany({ workspaceId: scope.workspaceId, 'requestPayload.data.entityId': { $in: ids } });
}

/** Takes the person out of referral links without deleting the employee's referral. */
export async function detachReferrals(scope: CandidateScope): Promise<void> {
  await ReferralModel.updateMany({ workspaceId: scope.workspaceId }, { $pull: { applicationIds: { $in: scope.applicationIds } } });
}

/** Anonymize keeps the pipeline for reporting, so free text that could identify the person is blanked in place. */
export async function redactRelatedText(scope: CandidateScope): Promise<void> {
  const apps = { $in: scope.applicationIds };
  await MessageModel.updateMany({ applicationId: apps }, { subject: null, body: '[Removed at the candidate’s request]' });
  await InterviewModel.updateMany({ candidateId: scope.candidateId }, { title: 'Interview', notes: '', location: '' });
  await InterviewFeedbackModel.updateMany({ applicationId: apps }, { summary: '', 'ratings.$[].note': '' });
  // The offer link must stop working, and its free text is personal.
  // The token has a unique index, so it must be removed rather than set to null.
  await OfferModel.updateMany({ candidateId: scope.candidateId }, { note: null, decisionNote: null, $unset: { token: 1 } });
  await ScreeningResultModel.updateMany({ candidateId: scope.candidateId }, { summary: '', strengths: [], concerns: [] });
  await ApplicationModel.updateMany(
    { _id: apps },
    { 'rejection.note': null, 'screeningResult.summary': null, 'screeningResult.strengths': [], 'screeningResult.concerns': [] },
  );
}

/** Everything held about one person, as a JSON-friendly object, for a subject-access request. */
export async function buildExport(scope: CandidateScope) {
  const apps = { $in: scope.applicationIds };
  const storage = getStorageProvider();
  const link = async (ref: { storageKey: string; fileName?: string; mimeType?: string } | null | undefined) =>
    ref?.storageKey ? { fileName: ref.fileName ?? null, downloadUrl: await storage.createDownloadUrl({ storageKey: ref.storageKey, fileName: ref.fileName ?? 'file', mimeType: ref.mimeType ?? 'application/octet-stream' }, 7 * 24 * 3600) } : null;

  const [candidate, applications, answers, screening, messages, interviews, feedback, offers, referrals, contacts, events] = await Promise.all([
    CandidateModel.findOne({ _id: scope.candidateId, workspaceId: scope.workspaceId }).lean(),
    ApplicationModel.find({ _id: apps }).lean(),
    ApplicationAnswersModel.find({ applicationId: apps }).lean(),
    ScreeningResultModel.find({ candidateId: scope.candidateId }).lean(),
    MessageModel.find({ applicationId: apps }).sort({ createdAt: 1 }).lean(),
    InterviewModel.find({ candidateId: scope.candidateId }).lean(),
    InterviewFeedbackModel.find({ applicationId: apps }).lean(),
    OfferModel.find({ candidateId: scope.candidateId }).select('-token').lean(),
    ReferralModel.find({ workspaceId: scope.workspaceId, applicationIds: apps }).select('code jobId rewardStatus createdAt').lean(),
    SourcedContactModel.find(contactFilter(scope)).select('-rawProfile').lean(),
    EventModel.find({ $or: [{ candidateId: scope.candidateId }, { applicationId: apps }] }).select('type createdAt actorLabel applicationId').sort({ createdAt: 1 }).lean(),
  ]);

  const answerBundle = await Promise.all(
    answers.map(async (a) => ({
      applicationId: a.applicationId,
      answers: await Promise.all(
        (a.answers ?? []).map(async (x) => {
          const refs = fileRefs(x.value);
          return refs.length ? { questionId: x.questionId, files: (await Promise.all(refs.map(link))).filter(Boolean) } : { questionId: x.questionId, value: x.value };
        }),
      ),
    })),
  );

  return {
    exportedAt: new Date().toISOString(),
    note: 'Download links expire after 7 days. Internal system logs and audit records are not included.',
    candidate: candidate && { ...candidate, resume: await link(candidate.resume as never) },
    applications,
    applicationAnswers: answerBundle,
    aiScreeningResults: screening,
    messages,
    interviews,
    interviewFeedback: feedback,
    offers,
    referrals,
    sourcingContacts: contacts,
    activityTimeline: events,
  };
}
