import { config } from '../config/env';
import type { OfferDto, OfferCompensationDto, PublicOfferDto } from '../../lib/shared';

function toCompensationDto(c: any): OfferCompensationDto {
  return {
    baseSalary: c.baseSalary,
    currency: c.currency ?? 'USD',
    bonus: c.bonus ?? null,
    equity: c.equity ?? null,
    startDate: new Date(c.startDate).toISOString(),
    employmentType: c.employmentType ?? null,
  };
}

export function toOfferDto(o: any): OfferDto {
  // Expiry is only written when the candidate opens the link, so a SENT offer past its date reads as EXPIRED here.
  const expired = o.status === 'SENT' && new Date(o.expiresAt).getTime() < Date.now();
  const status = expired ? 'EXPIRED' : o.status;
  return {
    id: String(o._id),
    workspaceId: String(o.workspaceId),
    applicationId: String(o.applicationId),
    candidateId: String(o.candidateId),
    jobId: String(o.jobId),
    status,
    compensation: toCompensationDto(o.compensation),
    note: o.note ?? null,
    expiresAt: new Date(o.expiresAt).toISOString(),
    sentAt: o.sentAt ? new Date(o.sentAt).toISOString() : null,
    respondedAt: o.respondedAt ? new Date(o.respondedAt).toISOString() : null,
    link: status === 'SENT' && o.token ? `${config.publicAppUrl}/offer/${o.token}` : null,
    decisionNote: o.decisionNote ?? null,
    createdBy: o.createdBy ? String(o.createdBy) : null,
    createdAt: new Date(o.createdAt).toISOString(),
    updatedAt: new Date(o.updatedAt).toISOString(),
  };
}

export function toPublicOfferDto(
  o: any,
  meta: { jobTitle: string; companyName: string; candidateName: string },
): PublicOfferDto {
  return {
    status: o.status,
    jobTitle: meta.jobTitle,
    companyName: meta.companyName,
    candidateName: meta.candidateName,
    compensation: toCompensationDto(o.compensation),
    note: o.note ?? null,
    expiresAt: new Date(o.expiresAt).toISOString(),
    sentAt: o.sentAt ? new Date(o.sentAt).toISOString() : null,
    respondedAt: o.respondedAt ? new Date(o.respondedAt).toISOString() : null,
  };
}
