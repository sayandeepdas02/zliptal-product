import type { Metadata } from 'next';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { MotionProvider } from '@/components/marketing/landing/motion-provider';
import { landingFonts } from '@/components/marketing/landing/fonts';
import { GradientButton, GridBackdrop, Pill, TYPE } from '@/components/marketing/landing/primitives';

// Next already sends a 404 status and its own noindex tag for this page; the title is for the tab.
export const metadata: Metadata = { title: 'Page not found' };

const LINKS = [
  { label: 'Pricing', href: '/pricing' },
  { label: 'Blog', href: '/blog' },
  { label: 'Comparisons', href: '/comparisons' },
  { label: 'About', href: '/about' },
];

/**
 * The 404 page for every unknown URL, in the marketing site's shell, so a broken link still
 * leads somewhere useful (it answers 404, never a redirect to the homepage). No <main> of its
 * own: a notFound() inside the job apply pages renders this inside that layout's <main>.
 */
export default function NotFound() {
  return (
    <div className={cn(landingFonts, 'flex min-h-screen flex-col bg-white text-foreground')}>
      <MotionProvider>
        <SiteHeader />
        <section className="relative flex-1 px-5 pb-[100px] pt-[140px] tablet:px-[50px] tablet:pt-[200px]">
          <GridBackdrop />
          <div className="relative mx-auto flex max-w-[640px] flex-col items-center text-center">
            <Pill>404</Pill>
            <h1 className={cn('mt-2.5 text-balance text-black', TYPE.h2)}>This page doesn’t exist</h1>
            <p className={cn('mt-6 text-pretty text-lp-gray-700', TYPE.body)}>
              The link may be old or mistyped. Here are the pages most people are looking for.
            </p>
            <div className="mt-8">
              <GradientButton href="/">Go to the home page</GradientButton>
            </div>
            <nav aria-label="Popular pages" className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn('rounded-sm text-lp-blue-500 outline-none hover:text-lp-blue-600 focus-visible:ring-2 focus-visible:ring-lp-blue-400', TYPE.pill)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </section>
        <SiteFooter />
      </MotionProvider>
    </div>
  );
}
