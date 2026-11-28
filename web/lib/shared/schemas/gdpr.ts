import { z } from 'zod';

export const createGdprRequestSchema = z.object({
  type: z.enum(['ANONYMIZE', 'DELETE']),
  reason: z.string().trim().min(1).max(500),
});
export type CreateGdprRequestInput = z.infer<typeof createGdprRequestSchema>;

/** One row in Settings > Data requests. Names are looked up at read time, so an erased candidate shows as removed. */
export type GdprRequestDto = {
  id: string;
  type: 'ANONYMIZE' | 'DELETE';
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  reason: string;
  candidateId: string;
  /** null once the candidate has been deleted. */
  candidateName: string | null;
  requestedByName: string | null;
  createdAt: string;
  completedAt: string | null;
  error: string | null;
};

export type GdprRequestListDto = { items: GdprRequestDto[]; total: number; page: number; limit: number };
