import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Reveal } from './motion';
import { RollText, TYPE } from './primitives';
import { InfoTip } from './info-tip';

/** What a plan card's button does: follow a link (the landing's sign-up) or run an action (the dashboard's checkout). */
export type PlanCardAction = { label: string } & ({ href: string } | { onClick: () => void; disabled?: boolean });

/** The Framer design's tick (15 × 11). `light` draws it white, for the gold Lifetime card. */
export function Tick({ light = false }: { light?: boolean }) {
  return (
    <svg
      viewBox="0 0 14.583 11.175"
      width={15}
      height={11}
      aria-hidden
      className={cn('shrink-0', light ? 'fill-white' : 'fill-black')}
    >
      <path d="M14.583 1.175 4.583 11.175 0 6.592 1.175 5.417 4.583 8.817 13.408 0Z" />
    </svg>
  );
}

/** A plan card's CTA: a Link for `href` actions, a button for `onClick` ones. Same hover roll on both. */
export function CardButton({ action, className }: { action: PlanCardAction; className: string }) {
  const buttonClass = cn(
    'group flex items-center justify-center rounded-[15px] px-2.5 py-[15px] outline-none',
    'focus-visible:ring-2 focus-visible:ring-lp-blue-400 focus-visible:ring-offset-2',
    TYPE.button,
    className,
  );
  const label = <RollText className="h-[1.3em]">{action.label}</RollText>;

  return 'href' in action ? (
    <Link href={action.href} className={buttonClass}>
      {label}
    </Link>
  ) : (
    <button
      type="button"
      onClick={action.onClick}
      disabled={action.disabled}
      className={cn(buttonClass, 'disabled:pointer-events-none disabled:opacity-60')}
    >
      {label}
    </button>
  );
}

/**
 * What a plan includes. Framer clips its cards to 648px, which leaves 35px under the
 * longer list; the bottom padding reproduces that. `info` adds an (i) tooltip after the
 * matching lines, keyed by the line's text.
 */
export function FeatureList({
  items,
  info,
  light = false,
  className,
}: {
  items: string[];
  info?: Record<string, string>;
  light?: boolean;
  className?: string;
}) {
  return (
    <ul className={cn('flex flex-col gap-2.5 px-[18px] pb-[35px] pt-[37px]', className)}>
      {items.map((f) => (
        <li key={f} className={cn('flex items-center gap-2.5 pl-3', light ? 'text-white' : 'text-black', TYPE.label)}>
          <Tick light={light} />
          {f}
          {info?.[f] && <InfoTip text={info[f]} className="-ml-1" />}
        </li>
      ))}
    </ul>
  );
}

/** The card wrapper: animates in on scroll on the landing, static in the app. */
export function CardShell({ reveal, className, children }: { reveal: boolean; className: string; children: React.ReactNode }) {
  return reveal ? <Reveal className={className}>{children}</Reveal> : <div className={className}>{children}</div>;
}
