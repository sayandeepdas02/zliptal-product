import { cn } from '@/lib/utils';

/**
 * Nick Launches' "Featured" badge for our listing. A remote PNG (244×56), hence a plain <img>; sized by
 * height like the other footer badges. The footer panel is always light, so only the light variant is used
 * (Nick Launches also serves `featured-dark.png` for dark backgrounds).
 */
export function NickLaunchesBadge({ className }: { className?: string }) {
  return (
    <a
      href="https://nicklaunches.com/products/zliptal/"
      target="_blank"
      rel="noopener"
      className={cn('inline-block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-lp-blue-400 focus-visible:ring-offset-2', className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://nicklaunches.com/badges/featured.png"
        alt="Zliptal on Nick Launches"
        width={244}
        height={56}
        loading="lazy"
        className="block h-8 w-auto"
      />
    </a>
  );
}
