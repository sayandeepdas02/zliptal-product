import type { CreateGdprRequestInput, GdprRequestDto, GdprRequestListDto } from '../../lib/shared';
import { UserModel } from '../models/user.model';
import { buildExport, loadScope } from './gdpr-data';
import { CandidateModel } from '../models/candidate.model';
import { candidateRepository } from '../repositories/candidate.repository';
import { GdprRequestModel } from '../models/gdpr-request.model';
import { gdprRequestRepository } from '../repositories/gdpr-request.repository';
import { eventBus } from '../events/event-bus';
import { jobQueue } from '../queue/job-queue';
import { auditService } from './audit.service';
import { logger } from '../utils/logger';
import { notFound, badRequest, conflict } from '../utils/errors';

export const gdprService = {
  /**
   * Kicks off a GDPR erasure request for a candidate: records the request,
   * marks the candidate as pending, and enqueues the async worker that does
   * the actual scrubbing/deletion (never done inline — see
   * workers/handlers/anonymize-candidate.ts and delete-candidate.ts).
   */
  async requestDeletion(
    workspaceId: string,
    candidateId: string,
    actorUserId: string,
    input: CreateGdprRequestInput,
  ) {
    const candidate = await candidateRepository.findInWorkspace(workspaceId, candidateId);
    if (!candidate) throw notFound('Candidate not found');

    const pendingStatus = input.type === 'DELETE' ? 'DELETION_PENDING' : 'ANONYMIZATION_PENDING';

    // Atomic ACTIVE -> PENDING transition prevents concurrent requests.
    const updated = await CandidateModel.findOneAndUpdate(
      { _id: candidateId, workspaceId, $or: [{ gdprStatus: 'ACTIVE' }, { gdprStatus: { $exists: false } }] },
      { gdprStatus: pendingStatus, gdprRequestedAt: new Date(), gdprRequestedBy: actorUserId, gdprDeletionReason: input.reason },
      { new: true },
    );
    if (!updated) throw conflict('Candidate is not in ACTIVE state or a deletion is already in progress');

    // All post-update operations are wrapped in a single try/catch so that a
    // failure in any step (record creation, audit, event, or enqueue) reverts
    // the candidate back to ACTIVE instead of leaving it stuck in PENDING.
    let request: any;
    try {
      request = await gdprRequestRepository.create({
        workspaceId: workspaceId as any,
        candidateId: candidateId as any,
        type: input.type,
        status: 'PENDING',
        requestedBy: actorUserId as any,
        reason: input.reason,
      });

      await auditService.log({
        workspaceId,
        userId: actorUserId,
        action: 'gdpr.deletion_requested',
        resourceType: 'candidate',
        resourceId: candidateId,
        metadata: { type: input.type, reason: input.reason, requestId: String(request._id) },
      });

      await eventBus.publish({
        workspaceId,
        type: 'candidate.deletion.requested',
        entityType: 'candidate',
        entityId: candidate._id,
        candidateId: candidate._id,
        actorId: actorUserId,
        actorLabel: 'system',
        payload: { type: input.type, reason: input.reason, requestId: String(request._id) },
      });

      const jobType = input.type === 'DELETE' ? 'DELETE_CANDIDATE' : 'ANONYMIZE_CANDIDATE';
      await jobQueue.enqueue(
        jobType,
        { workspaceId, candidateId, gdprRequestId: String(request._id) },
        { idempotencyKey: `${jobType.toLowerCase()}:${String(request._id)}` },
      );
    } catch (err) {
      logger.error({ err, candidateId, requestId: request ? String(request._id) : 'n/a' }, 'GDPR post-update step failed; restoring candidate to ACTIVE');
      await CandidateModel.findByIdAndUpdate(candidateId, { gdprStatus: 'ACTIVE', gdprRequestedAt: null, gdprRequestedBy: null, gdprDeletionReason: null });
      if (request) {
        await gdprRequestRepository.update(String(request._id), { status: 'FAILED' });
      }
      throw err;
    }

    return request;
  },

  /** A page of the workspace's data requests, with candidate and requester names resolved. */
  async list(workspaceId: string, { page = 1, limit = 20 } = {}): Promise<GdprRequestListDto> {
    const { items, total } = await gdprRequestRepository.findByWorkspace(workspaceId, { page, limit });
    const [candidates, users] = await Promise.all([
      CandidateModel.find({ _id: { $in: items.map((r) => r.candidateId) } }).select('name').lean(),
      UserModel.find({ _id: { $in: items.map((r) => r.requestedBy) } }).select('name').lean(),
    ]);
    const candidateName = new Map(candidates.map((c) => [String(c._id), c.name]));
    const userName = new Map(users.map((u) => [String(u._id), u.name]));
    const rows: GdprRequestDto[] = items.map((r) => ({
      id: String(r._id),
      type: r.type as GdprRequestDto['type'],
      status: r.status as GdprRequestDto['status'],
      reason: r.reason,
      candidateId: String(r.candidateId),
      candidateName: candidateName.get(String(r.candidateId)) ?? null,
      requestedByName: userName.get(String(r.requestedBy)) ?? null,
      createdAt: new Date(r.createdAt).toISOString(),
      completedAt: r.completedAt ? new Date(r.completedAt).toISOString() : null,
      error: r.error ?? null,
    }));
    return { items: rows, total, page, limit };
  },

  /** Puts a FAILED request back on the queue. The candidate is still marked pending, so this is the only way forward. */
  async retry(workspaceId: string, requestId: string, actorUserId: string) {
    const request = await gdprRequestRepository.findById(requestId);
    if (!request || String(request.workspaceId) !== workspaceId) throw notFound('Request not found');
    if (request.status !== 'FAILED') throw conflict('Only failed requests can be retried');

    const reset = await GdprRequestModel.findOneAndUpdate({ _id: requestId, status: 'FAILED' }, { status: 'PENDING', error: null }, { new: true });
    if (!reset) throw conflict('Only failed requests can be retried');

    const jobType = request.type === 'DELETE' ? 'DELETE_CANDIDATE' : 'ANONYMIZE_CANDIDATE';
    await jobQueue.enqueue(
      jobType,
      { workspaceId, candidateId: String(request.candidateId), gdprRequestId: requestId },
      { idempotencyKey: `${jobType.toLowerCase()}:${requestId}:retry:${Date.now()}` },
    );
    await auditService.log({ workspaceId, userId: actorUserId, action: 'gdpr.retried', resourceType: 'candidate', resourceId: String(request.candidateId), metadata: { requestId } });
    return reset;
  },

  /** Subject-access export: everything held about one candidate, as JSON. Logged so there is a record of who exported what. */
  async exportData(workspaceId: string, candidateId: string, actorUserId: string) {
    const scope = await loadScope(workspaceId, candidateId);
    if (!scope) throw notFound('Candidate not found');
    const bundle = await buildExport(scope);
    await auditService.log({ workspaceId, userId: actorUserId, action: 'gdpr.exported', resourceType: 'candidate', resourceId: candidateId });
    return bundle;
  },
};
