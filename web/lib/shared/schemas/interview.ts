import { z } from 'zod';

export const INTERVIEW_TYPES = ['PHONE_SCREEN', 'TECHNICAL', 'ONSITE', 'CULTURE', 'HIRING_MANAGER', 'OTHER'] as const;
export type InterviewType = (typeof INTERVIEW_TYPES)[number];

export const INTERVIEW_STATUSES = ['SCHEDULED', 'COMPLETED', 'CANCELLED'] as const;
export type InterviewStatus = (typeof INTERVIEW_STATUSES)[number];

/** Strong no → strong yes, the four-point hiring recommendation scale. */
export const RECOMMENDATIONS = ['STRONG_NO', 'NO', 'YES', 'STRONG_YES'] as const;
export type Recommendation = (typeof RECOMMENDATIONS)[number];
export const RECOMMENDATION_SCORE: Record<Recommendation, number> = { STRONG_NO: 1, NO: 2, YES: 3, STRONG_YES: 4 };

/* ---------- Scorecard templates ---------- */

const attributeSchema = z.object({
  /** Stable id within the template; generated server-side when omitted. */
  id: z.string().trim().min(1).max(40).optional(),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(300).optional().default(''),
});

export const createScorecardSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(500).optional().default(''),
  attributes: z.array(attributeSchema).min(1).max(20),
});
export type CreateScorecardInput = z.infer<typeof createScorecardSchema>;

export const updateScorecardSchema = createScorecardSchema.partial();
export type UpdateScorecardInput = z.infer<typeof updateScorecardSchema>;

export type ScorecardAttributeDto = { id: string; name: string; description: string };
export type ScorecardDto = {
  id: string;
  name: string;
  description: string;
  attributes: ScorecardAttributeDto[];
  createdAt: string;
  updatedAt: string;
};

/* ---------- Interviews ---------- */

export const scheduleInterviewSchema = z.object({
  title: z.string().trim().min(1).max(120),
  type: z.enum(INTERVIEW_TYPES).default('OTHER'),
  scheduledAt: z.string().datetime({ offset: true }),
  durationMinutes: z.number().int().min(5).max(480).default(45),
  location: z.string().trim().max(300).optional().default(''),
  interviewerIds: z.array(z.string().min(1)).min(1).max(10),
  scorecardId: z.string().min(1).nullable().optional(),
  notes: z.string().trim().max(2000).optional().default(''),
});
export type ScheduleInterviewInput = z.infer<typeof scheduleInterviewSchema>;

export const updateInterviewSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  type: z.enum(INTERVIEW_TYPES).optional(),
  scheduledAt: z.string().datetime({ offset: true }).optional(),
  durationMinutes: z.number().int().min(5).max(480).optional(),
  location: z.string().trim().max(300).optional(),
  interviewerIds: z.array(z.string().min(1)).min(1).max(10).optional(),
  notes: z.string().trim().max(2000).optional(),
  status: z.enum(INTERVIEW_STATUSES).optional(),
});
export type UpdateInterviewInput = z.infer<typeof updateInterviewSchema>;

export type InterviewerDto = { userId: string; name: string; email: string; hasSubmitted: boolean };
export type InterviewDto = {
  id: string;
  applicationId: string;
  candidateId: string;
  jobId: string;
  title: string;
  type: InterviewType;
  status: InterviewStatus;
  scheduledAt: string;
  durationMinutes: number;
  location: string;
  notes: string;
  scorecardId: string | null;
  scorecardName: string | null;
  scorecardAttributes: ScorecardAttributeDto[];
  interviewers: InterviewerDto[];
  createdAt: string;
};

/** The "my interviews" inbox row: an interview plus context to render it without extra fetches. */
export type MyInterviewDto = InterviewDto & { candidateName: string; jobTitle: string; feedbackDue: boolean };

/* ---------- Feedback ---------- */

export const submitFeedbackSchema = z.object({
  ratings: z
    .array(
      z.object({
        attributeId: z.string().min(1),
        rating: z.number().int().min(1).max(4),
        note: z.string().trim().max(1000).optional().default(''),
      }),
    )
    .max(20)
    .default([]),
  recommendation: z.enum(RECOMMENDATIONS),
  summary: z.string().trim().max(5000).optional().default(''),
});
export type SubmitFeedbackInput = z.infer<typeof submitFeedbackSchema>;

export type FeedbackDto = {
  id: string;
  interviewId: string;
  interviewTitle: string;
  applicationId: string;
  interviewerId: string;
  interviewerName: string;
  ratings: Array<{ attributeId: string; attributeName: string; rating: number; note: string }>;
  recommendation: Recommendation;
  summary: string;
  submittedAt: string;
};

export type FeedbackSummaryDto = {
  total: number;
  byRecommendation: Record<Recommendation, number>;
  /** Mean recommendation score on the 1–4 scale, null with no feedback. */
  averageScore: number | null;
  /** Pending = interviewers on non-cancelled interviews who have not submitted yet. */
  pendingCount: number;
};
export type ApplicationFeedbackDto = { feedback: FeedbackDto[]; summary: FeedbackSummaryDto };
