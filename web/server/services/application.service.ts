import crypto from 'node:crypto';
import type { PublicApplicationInput, PublicJobDto, FormQuestion, PublicUploadPresignInput, PublicUploadPresignDto, FileRef } from '../../lib/shared';
import { PUBLIC_UPLOAD_LIMITS } from '../../lib/shared';
import { workspaceRepository } from '../repositories/workspace.repository';
import { companyService } from './company.service';
import { jobRepository } from '../repositories/job.repository';
import { candidateRepository } from '../repositories/candidate.repository';
import { applicationRepository, answersRepository } from '../repositories/application.repository';
import { candidateService } from './candidate.service';
import { formService } from './form.service';
import { toPublicJobDto } from '../serializers/job.serializer';
import { getStorageProvider, emailTemplates } from '../integrations';
import { assertValidResume } from '../utils/file-validation';
import { screeningService } from './screening.service';
import { eventBus } from '../events/event-bus';
import { jobQueue } from '../queue/job-queue';
import { referralService } from './referral.service';
import { notFound, badRequest, conflict, payloadTooLarge, unsupportedMediaType } from '../utils/errors';
import { config } from '../config/env';
import { logger } from '../utils/logger';
import { trackEvent } from '../integrations/posthog';

const safeFileName = (name: string) => name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
const randomId = () => crypto.randomBytes(8).toString('hex');
const pendingPrefix = (workspaceId: string, jobId: string) => `pending/${workspaceId}/${jobId}/`;

/** A candidate-uploaded file, already in storage under `pending/` (uploaded with a presigned URL). */
interface UploadedFile {
  key: string;
  fileName: string;
  mimeType: string;
}

/**
 * Takes ownership of a file the browser uploaded straight to storage: it must sit under this job's
 * pending area, exist, fit the size limit, have an allowed type, and (for resumes) match its magic bytes.
 * Only then is it moved to its permanent key. Nothing the client says about the file is trusted.
 */
async function claimUpload(
  storage: ReturnType<typeof getStorageProvider>,
  upload: UploadedFile,
  opts: { workspaceId: string; jobId: string; finalPrefix: 'resumes' | 'question-answers'; maxBytes: number; mimes: readonly string[]; resume: boolean },
): Promise<FileRef> {
  if (!upload.key.startsWith(pendingPrefix(opts.workspaceId, opts.jobId)) || upload.key.includes('..')) {
    throw badRequest('Invalid upload reference');
  }
  if (!opts.mimes.includes(upload.mimeType)) throw unsupportedMediaType('Unsupported file type');
  const head = await storage.head(upload.key);
  if (!head) throw badRequest('We could not find your uploaded file. Please upload it again.');
  if (head.size > opts.maxBytes) {
    await storage.delete(upload.key).catch(() => undefined);
    throw payloadTooLarge('File is too large');
  }
  if (opts.resume) {
    const first = await storage.readRange(upload.key, 0, 15);
    assertValidResume(first);
  }
  const finalKey = `${opts.finalPrefix}/${opts.workspaceId}/${randomId()}-${safeFileName(upload.fileName)}`;
  await storage.move(upload.key, finalKey);
  return { storageKey: finalKey, fileName: upload.fileName, fileSize: head.size, mimeType: upload.mimeType };
}

export const applicationService = {
  async getPublicJob(
    workspaceSlug: string,
    jobSlug: string,
  ): Promise<{ job: PublicJobDto; questions: FormQuestion[] }> {
    const workspace = await workspaceRepository.findBySlug(workspaceSlug);
    if (!workspace) throw notFound('Job not found');
    const job = await jobRepository.findBySlug(String(workspace._id), jobSlug);
    if (!job || job.status !== 'PUBLISHED') throw notFound('Job not found');

    const questions = await formService.getPublicQuestions(String(job._id));
    // Candidates see the company's identity, not the (internal) workspace's name and logo.
    const company = await companyService.forWorkspace(String(workspace._id));
    return {
      job: toPublicJobDto(job.toObject(), {
        name: company.name,
        slug: workspace.slug,
        logoUrl: company.logoUrl,
      }),
      questions,
    };
  },

  /**
   * Presigned upload URLs for a candidate's files. The browser PUTs each file straight to storage
   * (Vercel caps request bodies at 4.5MB), then submits the application with the returned keys.
   */
  async createPublicUploadUrls(workspaceSlug: string, jobSlug: string, input: PublicUploadPresignInput, origin?: string): Promise<PublicUploadPresignDto> {
    const workspace = await workspaceRepository.findBySlug(workspaceSlug);
    if (!workspace) throw notFound('Job not found');
    const workspaceId = String(workspace._id);
    const job = await jobRepository.findBySlug(workspaceId, jobSlug);
    if (!job || job.status !== 'PUBLISHED') throw notFound('This job is not accepting applications');
    const jobId = String(job._id);

    const resumes = input.files.filter((f) => f.kind === 'resume');
    const questionFiles = input.files.filter((f) => f.kind === 'questionFile');
    if (resumes.length > 1) throw badRequest('Only one resume can be uploaded');
    if (questionFiles.length > PUBLIC_UPLOAD_LIMITS.maxQuestionFiles) throw badRequest('Too many files');

    const storage = getStorageProvider();
    const uploads: PublicUploadPresignDto['uploads'] = [];
    for (const f of input.files) {
      const limits = f.kind === 'resume' ? PUBLIC_UPLOAD_LIMITS.resume : PUBLIC_UPLOAD_LIMITS.questionFile;
      if (!(limits.mimes as readonly string[]).includes(f.contentType)) {
        throw unsupportedMediaType(f.kind === 'resume' ? 'Please upload a PDF, DOC, or DOCX file' : 'Unsupported file type');
      }
      if (f.size > limits.maxBytes) throw payloadTooLarge('File is too large');
      if (f.kind === 'questionFile' && !f.questionId) throw badRequest('questionId is required for question files');
      const key = `${pendingPrefix(workspaceId, jobId)}${randomId()}-${safeFileName(f.fileName)}`;
      const presigned = await storage.createUploadUrl({ key, contentType: f.contentType, contentLength: f.size, originOverride: origin });
      uploads.push({ kind: f.kind, questionId: f.questionId, key, url: presigned.url, method: presigned.method, headers: presigned.headers });
    }
    return { uploads };
  },

  /**
   * Public application submission (spec §22). Ordered, idempotent writes:
   * upload resume -> find/create candidate -> create application -> save answers
   * -> emit event -> enqueue async parsing. The unique (job, candidate) index
   * prevents duplicate applications even under races.
   */
  async submitPublicApplication(
    workspaceSlug: string,
    jobSlug: string,
    input: PublicApplicationInput,
  ): Promise<{ applicationId: string }> {
    const workspace = await workspaceRepository.findBySlug(workspaceSlug);
    if (!workspace) throw notFound('Job not found');
    const workspaceId = String(workspace._id);
    const job = await jobRepository.findBySlug(workspaceId, jobSlug);
    if (!job || job.status !== 'PUBLISHED') throw notFound('This job is not accepting applications');
    const jobId = String(job._id);

    // Early duplicate check for a friendly message (unique index is the guarantee).
    const existingCandidate = await candidateRepository.findByEmail(workspaceId, input.email);
    if (existingCandidate) {
      const dup = await applicationRepository.findByJobAndCandidate(jobId, String(existingCandidate._id));
      if (dup) throw conflict("You've already applied to this role");
    }

    // 1. Take ownership of the uploaded resume (checked, then moved out of `pending/`).
    const storage = getStorageProvider();
    const fileRef = await claimUpload(storage, input.resume, {
      workspaceId,
      jobId,
      finalPrefix: 'resumes',
      maxBytes: PUBLIC_UPLOAD_LIMITS.resume.maxBytes,
      mimes: PUBLIC_UPLOAD_LIMITS.resume.mimes,
      resume: true,
    });

    // 2. Find or create candidate, attach the (new) resume.
    const candidate = await candidateService.findOrCreate(workspaceId, input);
    await candidateRepository.update(String(candidate._id), {
      resume: fileRef,
      resumeStatus: 'PENDING',
      parseError: null,
      ...(config.features.AV_SCANNING ? { avScanStatus: 'PENDING', avScanDetails: null, avScannedAt: null } : {}),
    });

    // 3. Create the application (unique index enforces one per job+candidate).
    // Referral attribution never trusts the client-supplied `source` alone —
    // only a code that actually resolves to a Referral for *this job* flips
    // it, since Referral.applicationIds feeds reward eligibility (real money,
    // however manually disbursed in v1).
    const referralId = await referralService.resolveForAttribution(input.referralCode, jobId);
    const effectiveSource = referralId ? 'REFERRAL' : input.source;
    let application;
    try {
      application = await applicationRepository.create({
        workspaceId,
        jobId,
        candidateId: candidate._id,
        status: 'ACTIVE',
        stage: 'APPLIED',
        source: effectiveSource,
        referralCode: referralId ? input.referralCode : null,
        appliedAt: new Date(),
      });
    } catch (err) {
      if (isDup(err)) throw conflict("You've already applied to this role");
      throw err;
    }
    if (referralId) {
      // Best-effort inline attempt; on transient failure fall back to a durable
      // background job so the referral linkage is never silently lost. The
      // idempotency key and $addToSet in the repo make double-execution safe.
      try {
        await referralService.recordApplication(referralId, String(application._id));
      } catch (err) {
        logger.error({ err, referralId, applicationId: String(application._id) }, 'failed to record referral application; enqueueing for retry');
        await jobQueue.enqueue(
          'LINK_REFERRAL_APPLICATION',
          { referralId, applicationId: String(application._id) },
          { idempotencyKey: `link-referral:${application._id}` },
        );
      }
    }

    // 4. Claim any custom FILE_UPLOAD/VIDEO_RECORDING question files, then save all answers.
    // The client never supplies a storage reference for an answer directly (see publicAnswerValueSchema):
    // only the server, after checking the stored object, attaches a FileRef to an answer.
    const fileAnswers = await Promise.all(
      input.questionFiles.map(async (f) => ({
        questionId: f.questionId,
        value: await claimUpload(storage, f, {
          workspaceId,
          jobId,
          finalPrefix: 'question-answers',
          maxBytes: PUBLIC_UPLOAD_LIMITS.questionFile.maxBytes,
          mimes: PUBLIC_UPLOAD_LIMITS.questionFile.mimes,
          resume: false,
        }),
      })),
    );
    const allAnswers = [...input.answers, ...fileAnswers];
    if (allAnswers.length) {
      await answersRepository.upsert(String(application._id), allAnswers);
    }

    // 5. Emit domain event + 6. enqueue async resume parsing (never blocks response).
    await eventBus.publish({
      workspaceId,
      type: 'application.created',
      entityType: 'application',
      entityId: application._id,
      applicationId: application._id,
      candidateId: candidate._id,
      actorLabel: 'candidate',
      payload: { jobId, source: effectiveSource },
    });
    // AI screening is paid from the plan's included quota, then credits. When
    // neither is available the applicant is still accepted, just left
    // unscored (AWAITING_CREDITS) — intake never blocks on billing.
    if ((await screeningService.authorizeScreening(workspaceId, String(application._id))) === 'BILLED') {
      const resumeJobType = config.features.AV_SCANNING ? 'SCAN_RESUME' : 'PARSE_RESUME';
      // Never throws: an enqueue failure marks the screening FAILED (free retry)
      // instead of failing an application that was already saved.
      await screeningService.queueScreening(workspaceId, String(candidate._id), String(application._id), {
        jobType: resumeJobType,
        idempotencyKey: `${resumeJobType.toLowerCase()}:${application._id}`,
      });
    }

    // Confirmation email: enqueued (never sent inline) and never allowed to fail the application.
    try {
      const confirmEmail = emailTemplates.applicationConfirmation({
        candidateName: candidate.name,
        jobTitle: job.title,
        companyName: (await companyService.forWorkspace(String(workspace._id))).name,
      });
      await jobQueue.enqueue(
        'SEND_EMAIL',
        { to: candidate.email, subject: confirmEmail.subject, html: confirmEmail.html, text: confirmEmail.text },
        { idempotencyKey: `app-confirm:${application._id}` },
      );
    } catch (e) {
      logger.warn({ applicationId: String(application._id), err: e }, 'application confirmation email enqueue failed');
    }

    trackEvent(String(candidate._id), 'candidate.applied', { workspaceId, jobId, applicationId: String(application._id) });
    logger.info({ applicationId: String(application._id), jobId }, 'application submitted');
    return { applicationId: String(application._id) };
  },
};

function isDup(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && (err as any).code === 11000;
}
