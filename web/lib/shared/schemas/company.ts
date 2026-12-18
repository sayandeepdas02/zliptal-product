import { z } from 'zod';

/**
 * The company's public identity, owned by the account (not a workspace): the name and logo
 * candidates see on the careers page, application pages and emails. Only the account owner
 * (the admin) can change it. The careers URL has its own endpoints (see careers.ts).
 */
export const updateCompanySchema = z.object({
  name: z.string().trim().min(1, 'Company name is required').max(120).optional(),
  logoUrl: z.string().url().optional().or(z.literal('')),
});
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;

export type CompanyProfileDto = {
  name: string;
  logoUrl: string | null;
  /** The public careers URL slug (/{slug}/careers), or null until one is claimed. */
  careersSlug: string | null;
  /** Whether the current user (the account owner) may change these. */
  canEdit: boolean;
};
