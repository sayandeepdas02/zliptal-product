import { cn } from '@/lib/utils';

/**
 * Twelve Tools' "Featured on" badge. A remote SVG (148×40), hence a plain <img>; sized by height like the
 * other footer badges. The footer panel is always light, so only the light variant is used. The link stays
 * a plain, followed link (no rel="nofollow") in case the directory checks the page for it.
 */
export function TwelveToolsBadge({ className }: { className?: string }) {
  return (
    <a
      href="https://twelve.tools"
      target="_blank"
      rel="noopener"
      className={cn('inline-block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-lp-blue-400 focus-visible:ring-offset-2', className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://twelve.tools/badge1-light.svg"
        alt="Featured on Twelve Tools"
        width={148}
        height={40}
        loading="lazy"
        className="block h-8 w-auto"
      />
    </a>
  );
}
