import { cn } from '@/lib/utils';

/** PeerPush's badge for our listing. A remote PNG (230×65), hence a plain <img>; sized by height like the other footer badges. */
export function PeerPushBadge({ className }: { className?: string }) {
  return (
    <a
      href="https://peerpush.com/p/zliptal"
      target="_blank"
      rel="noopener"
      className={cn('inline-block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-lp-blue-400 focus-visible:ring-offset-2', className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://peerpush.com/p/zliptal/badge.png"
        alt="Zliptal on PeerPush"
        width={230}
        height={65}
        loading="lazy"
        className="block h-8 w-auto"
      />
    </a>
  );
}
