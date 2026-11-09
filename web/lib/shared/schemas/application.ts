import { z } from 'zod';
import {
  APPLICATION_STAGES,
  APPLICATION_STATUSES,
  CANDIDATE_SOURCES,
  PROCESSING_STATUSES,
  REJECTION_REASONS,
} from '../enums';
import type {
  ApplicationStatus,
  CandidateSource,
  ProcessingStatus,
} from '../enums';
import { fileRefSchema } from '../common';
import type { ScoreBreakdown } from '../scoring';
import type { LabelDto } from './label';

/** A FILE_UPLOAD/VIDEO_RECORDING question's answer — the uploaded file's storage reference. */
export const answerFileValueSchema = fileRefSchema;
export type AnswerFileValue = z.infer<typeof answerFileValueSchema>;

/** A single answer value can be text, number, boolean, a list (multi-choice), or an uploaded file reference. */
export const answerValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.string()),
  answerFileValueSchema,
]);
export type AnswerValue = z.infer<typeof answerValueSchema>;

export const applicationAnswerSchema = z.object({
  questionId: z.string().min(1),
  value: answerValueSchema,
});
export type ApplicationAnswer = z.infer<typeof applicationAnswerSchema>;

/**
 * What a candidate may submit directly in `answers`. File/video answers are never accepted this
 * way (a client-supplied storage reference could point at an arbitrary file); they are uploaded
 * separately and the server fills in the real FileRef itself after checking the stored object
 * (see application.service.ts).
 */
export const publicAnswerValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.string()),
]);
export const publicApplicationAnswerSchema = z.object({
  questionId: z.string().min(1),
  value: publicAnswerValueSchema,
});
export type PublicApplicationAnswer = z.infer<typeof publicApplicationAnswerSchema>;

/** Documents a candidate may attach to a public application, and their size limits. */
export const PUBLIC_UPLOAD_LIMITS = {
  resume: {
    maxBytes: 10 * 1024 * 1024,
    mimes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },
  questionFile: {
    // Up to 100MB so a recorded webcam clip fits; documents and images are far smaller in practice.
    maxBytes: 100 * 1024 * 1024,
    mimes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/png',
      'image/jpeg',
      'image/webp',
      'video/webm',
      'video/mp4',
      'video/quicktime',
    ],
  },
  maxQuestionFiles: 10,
} as const;

/** Request for presigned upload URLs: the browser uploads straight to storage (request bodies are capped at 4.5MB). */
export const publicUploadPresignSchema = z.object({
  files: z
    .array(
      z.object({
        kind: z.enum(['resume', 'questionFile']),
        fileName: z.string().trim().min(1).max(200),
        contentType: z.string().trim().min(1).max(120),
        size: z.number().int().positive(),
        /** The custom question a `questionFile` answers. */
        questionId: z.string().min(1).optional(),
      }),
    )
    .min(1)
    .max(PUBLIC_UPLOAD_LIMITS.maxQuestionFiles + 1),
});
export type PublicUploadPresignInput = z.infer<typeof publicUploadPresignSchema>;

export type PublicUploadPresignDto = {
  uploads: { kind: 'resume' | 'questionFile'; questionId?: string; key: string; url: string; method: 'PUT'; headers: Record<string, string> }[];
};

/** A file the browser already uploaded with a presigned URL. The server re-checks size and content before trusting it. */
export const publicUploadedFileSchema = z.object({
  key: z.string().min(1).max(400),
  fileName: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().min(1).max(120),
});

/**
 * Public application submission body (JSON). Files are uploaded first with presigned URLs and referenced
 * here by storage key; the server never trusts a client-supplied key to point outside this job's pending area.
 */
export const publicApplicationSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).optional(),
  location: z.string().trim().max(160).optional(),
  currentSalary: z.coerce.number().int().nonnegative().optional(),
  expectedSalary: z.coerce.number().int().nonnegative().optional(),
  linkedinUrl: z.string().url().optional().or(z.literal('')),
  source: z.enum(CANDIDATE_SOURCES).default('DIRECT'),
  /** Referral code from a `?ref=` link (see referral.ts) — server re-validates it, never trusts `source` alone. */
  referralCode: z.string().trim().max(20).optional(),
  answers: z.array(publicApplicationAnswerSchema).default([]),
  resume: publicUploadedFileSchema,
  /** Uploaded files that answer FILE_UPLOAD / VIDEO_RECORDING custom questions. */
  questionFiles: z
    .array(publicUploadedFileSchema.extend({ questionId: z.string().min(1) }))
    .max(PUBLIC_UPLOAD_LIMITS.maxQuestionFiles)
    .default([]),
});
export type PublicApplicationInput = z.infer<typeof publicApplicationSchema>;

export const stageChangeSchema = z.object({
  /** A job's stage id — one of its custom stages, or a system default if it hasn't customized. */
  stage: z.string().trim().min(1).max(40),
  note: z.string().trim().max(1000).optional(),
});
export type StageChangeInput = z.infer<typeof stageChangeSchema>;

export const rejectApplicationSchema = z.object({
  reason: z.enum(REJECTION_REASONS).optional(),
  note: z.string().trim().max(1000).optional(),
});
export type RejectApplicationInput = z.infer<typeof rejectApplicationSchema>;

export type ScreeningResultDto = {
  status: ProcessingStatus;
  score?: number | null;
  breakdown?: ScoreBreakdown | null;
  summary?: string | null;
  strengths?: string[];
  concerns?: string[];
  model?: string | null;
  provider?: string | null;
  promptVersion?: string | null;
  version?: number;
  createdAt?: string | null;
};

export type ApplicationDto = {
  id: string;
  workspaceId: string;
  jobId: string;
  candidateId: string;
  status: ApplicationStatus;
  /** The job's stage id this application currently sits in (custom or system default). */
  stage: string;
  source: CandidateSource;
  referralCode?: string | null;
  score?: number | null;
  screeningResult?: ScreeningResultDto | null;
  labels: LabelDto[];
  appliedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type ApplicationAnswersDto = {
  applicationId: string;
  answers: ApplicationAnswer[];
};

export { PROCESSING_STATUSES, APPLICATION_STAGES, APPLICATION_STATUSES };
