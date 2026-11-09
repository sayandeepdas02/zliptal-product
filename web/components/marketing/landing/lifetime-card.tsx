import { cn } from '@/lib/utils';
import { LIFETIME_PRICE, LIFETIME_TAGLINE, lifetimeFeatures } from '@/lib/pricing';
import { GOLD_GRADIENT, GOLD_PLATE, TYPE } from './primitives';
import { CardButton, CardShell, FeatureList } from './plan-card-parts';
import type { PlanCardAction } from './plan-card-parts';

/** A four-point sparkle for the "Recommended" label. */
function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={cn('size-3.5 fill-current', className)}>
      <path d="M8 0c.5 3.9 2.1 5.5 6 6-3.9.5-5.5 2.1-6 6-.5-3.9-2.1-5.5-6-6 3.9-.5 5.5-2.1 6-6Z" transform="translate(0 2)" />
    </svg>
  );
}

/**
 * A light band that sweeps across the card every few seconds. Purely decorative: absolutely
 * positioned, no pointer events, and hidden for reduced motion (the gold highlight stays).
 */
function Shine() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <span
        className={cn(
          'absolute -inset-y-1/4 left-0 w-1/3 animate-shine motion-reduce:hidden',
          'bg-[linear-gradient(90deg,rgba(255,255,255,0)_0%,rgba(255,244,214,0.45)_50%,rgba(255,255,255,0)_100%)]',
        )}
      />
    </span>
  );
}

/** Soft shadow under white text on gold, so it reads on the brighter highlights too. */
const TEXT_SHADOW = '[text-shadow:0_1px_2px_rgba(60,36,0,0.35)]';

/**
 * The Lifetime plan: one payment, everything in Max, 10,000 AI credits. Styled as a gold
 * "golden ticket" on the same skeleton as PlanCard (price panel, tagline, CTA, then the
 * list), with white text on gold and a white CTA. Its price is fixed, so it takes no `yearly`.
 */
export function LifetimeCard({
  action = { label: 'Get Lifetime', href: '/sign-up' },
  reveal = true,
  className,
}: {
  action?: PlanCardAction;
  reveal?: boolean;
  className?: string;
}) {
  return (
    <CardShell
      reveal={reveal}
      className={cn(
        'relative isolate flex w-full flex-col gap-2.5 overflow-hidden rounded-[27px] text-white',
        GOLD_GRADIENT,
        'shadow-[0_24px_60px_-24px_rgba(138,97,22,0.7),2px_2px_10px_rgba(0,0,0,0.04)]',
        // A thin bright rim, like the edge of a foil ticket.
        'ring-1 ring-inset ring-lp-gold-200/70',
        className,
      )}
    >
      <Shine />

      {/* Top: price panel, tagline and CTA on a raised block. */}
      <div className="relative flex flex-col gap-[23px] rounded-[27px] p-[18px] shadow-[0_2px_14px_rgba(60,36,0,0.18)]">
        <div className={cn('flex flex-col gap-[55px] rounded-[19px] p-[18px] ring-1 ring-inset ring-white/25', GOLD_PLATE)}>
          <div className="flex items-center gap-2.5">
            <span className={cn('rounded-[20px] bg-white px-3 py-[3px] text-black', TYPE.pill)}>Lifetime</span>
            <span className={cn('flex items-center gap-1 text-white', TYPE.pill, TEXT_SHADOW)}>
              <Sparkle className="text-lp-gold-100" />
              Recommended
            </span>
          </div>
          <p className={cn('flex items-baseline', TEXT_SHADOW)}>
            <span className="sr-only">{`$${LIFETIME_PRICE} once, for life`}</span>
            <span aria-hidden className={TYPE.h2}>
              ${LIFETIME_PRICE}
            </span>
            <span aria-hidden className={TYPE.per}>
              /lifetime
            </span>
          </p>
        </div>

        <p className={cn('px-3 pb-[17px] text-white', TYPE.label, TEXT_SHADOW)}>{LIFETIME_TAGLINE}</p>

        <CardButton
          action={action}
          className="bg-white text-black shadow-[0_8px_24px_-10px_rgba(60,36,0,0.55)] focus-visible:ring-white focus-visible:ring-offset-lp-gold-700"
        />
      </div>

      {/* A ticket's perforation between the stub and the list. */}
      <FeatureList
        items={lifetimeFeatures()}
        light
        className={cn('relative mx-[18px] mt-[18px] border-t border-dashed border-white/45 px-0 pb-[14px] pt-[19px]', TEXT_SHADOW)}
      />
      <p className={cn('relative px-[30px] pb-[28px] text-white/90', TYPE.pill, TEXT_SHADOW)}>
        One-time payment · non-refundable
      </p>
    </CardShell>
  );
}
