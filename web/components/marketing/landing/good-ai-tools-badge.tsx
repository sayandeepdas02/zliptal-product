import { cn } from '@/lib/utils';

/**
 * Good AI Tools' "Featured on" badge. The directory verifies our listing by finding this link on the
 * page, so it stays a plain, followed link (no rel="nofollow"). The image is remote, hence <img>.
 */
export function GoodAiToolsBadge({ className }: { className?: string }) {
  return (
    <a
      href="https://goodaitools.com/ai/zliptal"
      className={cn('inline-block rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-lp-blue-400 focus-visible:ring-offset-2', className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://goodaitools.com/assets/images/badge.png"
        alt="Listed on Good AI Tools"
        height={54}
        loading="lazy"
        className="block h-[54px] w-auto"
      />
    </a>
  );
}
