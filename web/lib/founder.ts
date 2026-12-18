/**
 * Sayandeep Das: Zliptal's founder and the author of the blog. One place for
 * the share metadata (the X handle credits shared links), the structured data
 * (author and founder profiles), the footer's social links and article bylines.
 */
export const FOUNDER = {
  name: 'Sayandeep Das',
  /** Shown in the author box under every article. */
  role: 'Founder of Zliptal',
  bio: 'Sayandeep builds Zliptal, an AI native hiring platform for small teams, and writes about applicant tracking systems, recruiting software and running a faster hiring process.',
  xHandle: '@deepmaxxing',
  xUrl: 'https://x.com/deepmaxxing',
  linkedinUrl: 'https://www.linkedin.com/in/sayandeep02/',
} as const;

/** Zliptal's own profiles: the footer's social links and the Organization's `sameAs`. */
export const COMPANY_PROFILES = {
  xUrl: FOUNDER.xUrl,
  linkedinUrl: 'https://www.linkedin.com/company/ziptal',
  crunchbaseUrl: 'https://www.crunchbase.com/organization/zliptal',
  instagramUrl: 'https://www.instagram.com/zliptal',
  youtubeUrl: 'https://www.youtube.com/@zliptal',
  /** The newsletter (beehiiv). */
  newsletterUrl: 'https://zliptal.beehiiv.com/',
} as const;

/** The founder as a schema.org Person, for structured data. */
export const FOUNDER_PERSON = {
  '@type': 'Person',
  name: FOUNDER.name,
  url: FOUNDER.linkedinUrl,
  jobTitle: 'Founder',
  worksFor: { '@type': 'Organization', name: 'Zliptal' },
  sameAs: [FOUNDER.xUrl, FOUNDER.linkedinUrl],
} as const;

/**
 * The careers slug Zliptal claims in its own workspace. `/careers` renders that workspace's live board,
 * so we hire through the product we sell. Claim it at /app/careers; until then the page shows "not hiring".
 */
export const COMPANY_CAREERS_SLUG = 'zliptal';
