import { cn } from '@/lib/utils';
import { LIFETIME_PRICE, LIFETIME_TAGLINE, lifetimeFeatures } from '@/lib/pricing';
import { GOLD_GRADIENT, GOLD_TEXT, TYPE } from './primitives';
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
 * A bright band that sweeps across the card every few seconds. Purely decorative: absolutely
 * positioned, no pointer events, and hidden for reduced motion (the metallic bands stay).
 */
function Shine() {
  return (
    // Under the content (the card is `isolate`, content is `relative` and comes later), so the
    // band brightens the gold behind the text instead of washing the text out.
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <span
        className={cn(
          'absolute -inset-y-1/4 left-0 w-1/3 animate-shine mix-blend-overlay motion-reduce:hidden',
          // Gold-tinted, so the sweep reads as light on metal rather than a white streak.
          'bg-[linear-gradient(90deg,rgba(255,214,90,0)_0%,rgba(255,224,120,0.75)_50%,rgba(255,214,90,0)_100%)]',
        )}
      />
    </span>
  );
}

/** Shadow under white text on the bright gold, so it stays readable on the highlights. */
const TEXT_SHADOW = '[text-shadow:0_1px_1px_rgba(100,62,0,0.65),0_0_12px_rgba(120,78,0,0.45)]';

/**
 * The Lifetime plan: one payment, everything in Max, 10,000 AI credits. A polished gold
 * "golden ticket" on the same skeleton as PlanCard: a white inner price panel with gold
 * text, then the tagline, a white CTA and the list in white on gold. Its price is fixed,
 * so it takes no `yearly`.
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
        // A warm glow under the card and a bright rim, like the edge of a foil ticket.
        'shadow-[0_24px_60px_-20px_rgba(214,160,30,0.65),0_2px_10px_rgba(0,0,0,0.05)]',
        'ring-1 ring-inset ring-[#ffd85c]/80',
        className,
      )}
    >
      <Shine />

      {/* Top: price panel, tagline and CTA on a raised block. */}
      <div className="relative flex flex-col gap-[23px] rounded-[27px] p-[18px] shadow-[0_2px_14px_rgba(120,80,0,0.18)]">
        <div className="flex flex-col gap-[55px] rounded-[19px] bg-white p-[18px] shadow-[0_6px_20px_-8px_rgba(120,80,0,0.35)]">
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                'rounded-[20px] px-3 py-[3px] text-white [text-shadow:0_1px_1px_rgba(110,70,0,0.5)]',
                GOLD_GRADIENT,
                TYPE.pill,
              )}
            >
              Lifetime
            </span>
            <span className={cn('flex items-center gap-1 font-semibold text-lp-gold-700', TYPE.pill)}>
              <Sparkle className="text-lp-gold-500" />
              Recommended
            </span>
          </div>
          <p className="flex items-baseline">
            <span className="sr-only">{`$${LIFETIME_PRICE} once, for life`}</span>
            <span aria-hidden className={cn(TYPE.h2, GOLD_TEXT)}>
              ${LIFETIME_PRICE}
            </span>
            <span aria-hidden className={cn(TYPE.per, GOLD_TEXT)}>
              /lifetime
            </span>
          </p>
        </div>

        <p className={cn('px-3 pb-[17px] font-semibold text-white', TYPE.label, TEXT_SHADOW)}>{LIFETIME_TAGLINE}</p>

        <CardButton
          action={action}
          className="bg-white text-black shadow-[0_8px_24px_-10px_rgba(120,80,0,0.6)] focus-visible:ring-white focus-visible:ring-offset-lp-gold-600"
        />
      </div>

      {/* A ticket's perforation between the stub and the list. */}
      <FeatureList
        items={lifetimeFeatures()}
        light
        className={cn(
          'relative mx-[18px] mt-[18px] border-t border-dashed border-[#8a5c06]/40 px-0 pb-[14px] pt-[19px] font-medium',
          TEXT_SHADOW,
        )}
      />
      <p className={cn('relative px-[30px] pb-[28px] text-white', TYPE.pill, TEXT_SHADOW)}>
        One-time payment · non-refundable
      </p>
    </CardShell>
  );
}
