import 'server-only';
import { connection } from 'next/server';
import type { PublicJobDto, FormQuestion, PublicCareersDto, PublicCareersJob } from '@/lib/shared';
import { connectDatabase } from '@/server/db/connect';
import { applicationService } from '@/server/services/application.service';
import { referralService } from '@/server/services/referral.service';
import { careersService } from '@/server/services/careers.service';

/*
 * Server-side reads for the public pages (job apply, careers, referral links, sitemap). The API now
 * runs inside this app, so these call the services directly instead of going over HTTP. Each helper
 * opts the page into dynamic rendering (`connection()`), like the old `cache: 'no-store'` fetches, and
 * returns null/empty on any failure so a database hiccup never breaks a page or the build.
 */

export interface PublicJobPayload {
  job: PublicJobDto;
  questions: FormQuestion[];
}

async function safe<T>(fn: () => Promise<T>): Promise<T | null> {
  await connection();
  try {
    await connectDatabase();
    return await fn();
  } catch {
    return null;
  }
}

/** Public job (no auth). Returns null when it does not exist or is not published. */
export function fetchPublicJob(workspaceSlug: string, jobSlug: string): Promise<PublicJobPayload | null> {
  return safe(() => applicationService.getPublicJob(workspaceSlug, jobSlug));
}

/** Resolves a `/r/:code` referral link. Returns null for an unknown or removed code. */
export function fetchReferralTarget(code: string): Promise<{ workspaceSlug: string; jobSlug: string } | null> {
  return safe(() => referralService.resolvePublic(code));
}

export function fetchPublicCareers(slug: string, previewToken?: string): Promise<PublicCareersDto | null> {
  return safe(() => careersService.getPublicCareers(slug, previewToken) as Promise<PublicCareersDto>);
}

export interface PublicCareersJobs {
  company: { name: string; logoUrl?: string | null; careersSlug: string };
  heading: string;
  openings: PublicCareersJob[];
  accentColor: string | null;
}


export async function fetchPublicCareersJobs(slug: string): Promise<PublicCareersJobs | null> {
  return safe(async () => {
    const data = await careersService.getPublicCareers(slug);
    return { company: data.company, heading: data.jobs.heading, openings: data.openings, accentColor: data.accentColor } as PublicCareersJobs;
  });
}

export interface SitemapEntries {
  careers: { slug: string; updatedAt: string }[];
  jobs: { workspaceSlug: string; jobSlug: string; updatedAt: string }[];
}

/** Every published careers/job URL, for `app/sitemap.ts`. Empty result on any failure — never blocks the build. */
export async function fetchSitemapEntries(): Promise<SitemapEntries> {
  const empty: SitemapEntries = { careers: [], jobs: [] };
  const entries = await safe(() => careersService.getSitemapEntries());
  return (entries as SitemapEntries | null) ?? empty;
}
