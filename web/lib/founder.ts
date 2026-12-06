/**
 * Rhea: the author of the Zliptal blog. One place for article bylines, the author box
 * under every post and the author's structured data.
 */
export const BLOG_AUTHOR = {
  name: 'Rhea',
  /** Shown in the author box under every article. */
  role: 'Writer at Zliptal',
  bio: 'Rhea writes the Zliptal blog, covering applicant tracking systems, recruiting software and how small teams can run a faster hiring process.',
  /** Square headshot, served from /public. */
  image: '/blog/authors/rhea.jpg',
} as const;

/** Zliptal's own profiles: the footer's social links and the Organization's `sameAs`. */
export const COMPANY_PROFILES = {
  linkedinUrl: 'https://www.linkedin.com/company/zliptal',
} as const;

/** The blog author as a schema.org Person, for structured data. */
export const BLOG_AUTHOR_PERSON = {
  '@type': 'Person',
  name: BLOG_AUTHOR.name,
  jobTitle: 'Writer',
  worksFor: { '@type': 'Organization', name: 'Zliptal' },
} as const;

/**
 * The careers slug Zliptal claims in its own workspace. `/careers` renders that workspace's live board,
 * so we hire through the product we sell. Claim it at /app/careers; until then the page shows "not hiring".
 */
export const COMPANY_CAREERS_SLUG = 'zliptal';
