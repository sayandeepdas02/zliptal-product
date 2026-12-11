import type { Faq, Heading } from './blog-types';

export type { Faq, Heading };

/** Client-safe half of the knowledge base: types only, so search components never import `node:fs`. */
export type ArticleMeta = {
  slug: string;
  title: string;
  description: string;
  category: string;
  /** Sort order inside a category (lower first). */
  order: number;
  updated: string;
  keywords: string[];
};

export type Article = ArticleMeta & {
  content: string;
  headings: Heading[];
  /** The short answer shown above the body. */
  takeaways: string[];
  faqs: Faq[];
  readingTime: number;
};

/** Category display order on the home page. Unknown categories sort last. */
export const KB_CATEGORY_ORDER = ['Getting started', 'Jobs and candidates', 'Interviews', 'Careers', 'AI screening', 'Sourcing and referrals', 'Analytics', 'Integrations', 'Data and privacy', 'Billing'] as const;
