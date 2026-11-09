'use client';

import { useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

/**
 * A small (i) that explains a feature line. Opens on hover and keyboard focus like any
 * tooltip, and also on tap, since touch screens have no hover. A tap or a tap elsewhere
 * closes it.
 */
export function InfoTip({ text, className }: { text: string; className?: string }) {
  const [open, setOpen] = useState(false);
  // On touch, lifting the finger fires pointerleave, which Radix treats as "hover ended"
  // and closes the tooltip the tap just opened. Ignore closes right after a tap.
  const tappedAt = useRef(0);
  // A tap focuses the button first, which already opens it; the click that follows must not
  // toggle it straight back shut.
  const openedAt = useRef(0);

  const change = (next: boolean) => {
    if (next) openedAt.current = Date.now();
    setOpen(next);
  };

  return (
    <TooltipProvider delayDuration={100}>
      <Tooltip
        open={open}
        onOpenChange={(next) => {
          if (!next && Date.now() - tappedAt.current < 500) return;
          change(next);
        }}
      >
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={text}
            onPointerDown={(e) => {
              if (e.pointerType !== 'mouse') tappedAt.current = Date.now();
            }}
            // Radix closes a tooltip on click; preventDefault skips that so a tap can toggle it.
            onClick={(e) => {
              e.preventDefault();
              if (Date.now() - openedAt.current < 400) return; // just opened by this tap's focus
              change(!open);
            }}
            className={cn(
              'inline-flex size-5 shrink-0 items-center justify-center rounded-full outline-none',
              'focus-visible:ring-2 focus-visible:ring-white/80',
              className,
            )}
          >
            <Info aria-hidden className="size-4" strokeWidth={2.25} />
          </button>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          align="center"
          className="rounded-[10px] border-0 bg-black px-3 py-2 font-manrope text-[13px] font-medium leading-5 text-white shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)]"
        >
          {text}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
