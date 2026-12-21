import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ComingSoon, Logo } from './site-header';
import { SummarizeWithAI } from './summarize-with-ai';
import { GoodAiToolsBadge } from './landing/good-ai-tools-badge';
import { NickLaunchesBadge } from './landing/nick-launches-badge';
import { PeerPushBadge } from './landing/peerpush-badge';
import { ProductHuntBadge } from './landing/product-hunt-badge';
import { TwelveToolsBadge } from './landing/twelve-tools-badge';
import { Reveal } from './landing/motion';
import { TYPE } from './landing/primitives';
import { BRAND, FOOTER, type FooterItem } from './landing/content';
import { COMPANY_PROFILES } from '@/lib/founder';

function FooterEntry({ item }: { item: FooterItem }) {
  if (item.comingSoon) {
    return (
      <span className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 text-lp-gray-500', TYPE.pill)}>
        {item.label}
        <ComingSoon label="Soon" />
      </span>
    );
  }
  const className = cn(
    'rounded-sm text-black outline-none hover:text-lp-blue-600 focus-visible:ring-2 focus-visible:ring-lp-blue-400',
    TYPE.pill,
  );
  if (/^https?:\/\//.test(item.href)) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
        {item.label}
      </a>
    );
  }
  return item.href.startsWith('mailto:') ? (
    <a href={item.href} className={className}>
      {item.label}
    </a>
  ) : (
    <Link href={item.href} className={className}>
      {item.label}
    </Link>
  );
}

/**
 * Width of the wordmark's box in em: "Zliptal" set in Manrope 600 at
 * −0.04em measures 4.0937em in the browser, and Framer's fitted text box adds
 * 0.0409em to the word (its trailing tracking) and centres the word in it.
 * The font size is the container width divided by this, so the word spans the
 * full content width at every size. Re-measure if the word or its style changes.
 */
const WORDMARK_EM_WIDTH = 4.1345;

/** The company's own profiles, as icons in the bottom bar. Brand glyphs are inline: lucide has no X or Crunchbase mark. */
const SOCIAL_LINKS = [
  {
    label: 'X (Twitter)',
    href: COMPANY_PROFILES.xUrl,
    icon: <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />,
  },
  {
    label: 'LinkedIn',
    href: COMPANY_PROFILES.linkedinUrl,
    icon: <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />,
  },
  {
    label: 'Instagram',
    href: COMPANY_PROFILES.instagramUrl,
    // Instagram's camera glyph, drawn with strokes (the svg's fill-current is turned off for these shapes).
    icon: (
      <>
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="17.4" cy="6.6" r="1.3" />
      </>
    ),
  },
  {
    label: 'YouTube',
    href: COMPANY_PROFILES.youtubeUrl,
    // YouTube's rounded play button: the body is filled, the triangle is cut out of it.
    icon: <path fillRule="evenodd" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />,
  },
  {
    label: 'Crunchbase',
    href: COMPANY_PROFILES.crunchbaseUrl,
    // A rounded square with the "cb" monogram, drawn as text so the glyph needs no brand artwork.
    icon: (
      <>
        <rect x="1" y="1" width="22" height="22" rx="4" />
        <text x="12" y="16.2" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="Manrope, Arial, sans-serif" className="fill-lp-blue-100">
          cb
        </text>
      </>
    ),
  },
  {
    label: 'Newsletter',
    href: COMPANY_PROFILES.newsletterUrl,
    // beehiiv: a rounded square with its "b" initial, drawn as text so it needs no brand artwork.
    icon: (
      <>
        <rect x="1" y="1" width="22" height="22" rx="4" />
        <text x="12" y="17.2" textAnchor="middle" fontSize="15" fontWeight="700" fontFamily="Manrope, Arial, sans-serif" className="fill-lp-blue-100">
          b
        </text>
      </>
    ),
  },
] as const;

const SITE_FILES = ['sitemap.xml', 'robots.txt', 'llms.txt'] as const;

/**
 * Footer, converted from the Framer design: a blue panel inset 10px, then the
 * brand and a four-column link directory (Product, Resources, Company, Legal),
 * the copyright line, and a giant wordmark fitted to the full width underneath.
 */
export function SiteFooter() {
  return (
    <footer className="p-2.5">
      <div className="rounded-[15px] bg-lp-blue-100 desktop:px-2.5">
        <Reveal className="flex flex-col gap-[100px] px-5 py-[30px] tablet:px-10 tablet:py-[50px] desktop:gap-[130px] desktop:px-[60px]">
          <div className="flex flex-col gap-[60px] tablet:gap-[50px]">
            {/* The brand row (with the ask-an-AI buttons on its right from desktop), then the four link columns. */}
            <div className="grid grid-cols-2 gap-x-5 gap-y-[50px] tablet:grid-cols-3 desktop:grid-cols-6">
              <div className="col-span-full flex flex-col gap-[30px] desktop:flex-row desktop:items-start desktop:justify-between desktop:gap-10">
                <div className="flex flex-col items-start gap-2.5">
                  <Logo />
                  <p className={cn('text-pretty text-lp-gray-800', TYPE.body)}>{FOOTER.tagline}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    <ProductHuntBadge small />
                    <GoodAiToolsBadge />
                    <PeerPushBadge />
                    <NickLaunchesBadge />
                    <TwelveToolsBadge />
                  </div>
                </div>
                <SummarizeWithAI />
              </div>

              {FOOTER.columns.map((column) => (
                <nav key={column.title} aria-label={column.title} className="flex flex-col gap-5">
                  <p className={cn('text-lp-gray-600', TYPE.label)}>{column.title}</p>
                  {/* flex keeps each row at the link's own 18px line, not the body's 24px. */}
                  <ul className="flex flex-col gap-2.5">
                    {column.links.map((item) => (
                      <li key={item.label} className="flex">
                        <FooterEntry item={item} />
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>

            <div
              className={cn(
                'flex flex-col gap-2.5 border-t border-black/10 pt-5 text-lp-gray-700 tablet:flex-row tablet:items-center tablet:justify-between',
                TYPE.pill,
              )}
            >
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <p>© {new Date().getFullYear()} {BRAND}. All rights reserved.</p>
                <nav aria-label="Social profiles" className="flex items-center gap-3.5">
                  {SOCIAL_LINKS.map(({ label, href, icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${BRAND} on ${label}`}
                      className="rounded-sm text-black outline-none transition-colors hover:text-lp-blue-600 focus-visible:ring-2 focus-visible:ring-lp-blue-400"
                    >
                      <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden className="fill-current">
                        {icon}
                      </svg>
                    </a>
                  ))}
                </nav>
              </div>
              {/* Machine-readable site files: plain anchors, they are not app routes. */}
              <nav aria-label="Site files" className="flex items-center gap-5">
                {SITE_FILES.map((file) => (
                  <a
                    key={file}
                    href={`/${file}`}
                    className="rounded-sm outline-none hover:text-lp-blue-600 focus-visible:ring-2 focus-visible:ring-lp-blue-400"
                  >
                    {file}
                  </a>
                ))}
              </nav>
            </div>
          </div>

          <div className="[container-type:inline-size]" aria-hidden>
            <p
              className="whitespace-nowrap pb-[0.1427em] text-center font-manrope font-semibold leading-[0.9] tracking-[-0.04em] text-lp-blue-600"
              style={{ fontSize: `calc(100cqw / ${WORDMARK_EM_WIDTH})` }}
            >
              Zliptal
            </p>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
