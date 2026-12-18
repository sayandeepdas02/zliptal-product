import { cn } from '@/lib/utils';

/** Zliptal's Product Hunt launch (7 Dec 2026). The launch id is also the post id the badge widget takes. */
const PRODUCT_HUNT = {
  url: 'https://www.producthunt.com/posts/zliptal?utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-zliptal',
  postId: '1347070',
};

/**
 * Product Hunt's "Find us on Product Hunt" badge, served live by Product Hunt (its vote count
 * updates itself). It is a remote SVG at a fixed 250×54 (`small` makes it 32px tall for the footer), so a
 * plain <img> rather than next/image.
 */
export function ProductHuntBadge({ className, small }: { className?: string; small?: boolean }) {
  return (
    <a
      href={PRODUCT_HUNT.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn('inline-block rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-lp-blue-400 focus-visible:ring-offset-2', className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=${PRODUCT_HUNT.postId}&theme=light`}
        alt="Zliptal on Product Hunt"
        width={250}
        height={54}
        loading="lazy"
        className={small ? 'block h-8 w-auto' : 'block h-[54px] w-[250px]'}
      />
    </a>
  );
}
