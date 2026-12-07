'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Users } from 'lucide-react';
import { EASE_OUT, POP, enter, type VisualState } from '@/components/marketing/landing/stage';
import { BLUE, Card, Count, CUE, Glass, MUTED, ZMark } from './kit';

/*
 * The pricing and market-share posts: a ranked bar chart of figures taken from
 * the article. Bars grow and their numbers count up; an item with no published
 * value (`value: null`) shows a padlocked "Get a quote" chip instead of a bar.
 * A highlight walks down the rows while the cover is on screen. The first row
 * can be Zliptal (brand mark, brand blue); the others stay neutral.
 */

export interface BarItem {
  label: string;
  /** The figure, or null when the vendor publishes none. */
  value: number | null;
  /** A short note under the label, such as "per user". */
  note?: string;
}

const GLASS = { left: 130, top: 262, width: 940, height: 480 };
const ROW = { top: 84, height: 66, gap: 10 };
const TRACK = 430;

export function BarsScene({
  v,
  title,
  caption,
  items,
  prefix = '',
  suffix = '',
  brandFirst = false,
}: {
  v: VisualState;
  title: string;
  caption: string;
  items: readonly BarItem[];
  prefix?: string;
  suffix?: string;
  brandFirst?: boolean;
}) {
  const max = Math.max(...items.map((i) => i.value ?? 0));
  const [spot, setSpot] = useState(-1);

  useEffect(() => {
    if (!v.started) return;
    if (v.reduced) return setSpot(0);
    const id = setTimeout(() => setSpot(0), (CUE + 1.4) * 1000);
    return () => clearTimeout(id);
  }, [v.started, v.reduced]);
  useEffect(() => {
    if (!v.looping || spot < 0) return;
    const id = setTimeout(() => setSpot((s) => (s + 1) % items.length), 1300);
    return () => clearTimeout(id);
  }, [v.looping, spot, items.length]);

  return (
    <motion.div {...enter(v, { opacity: 0, y: 40 }, { opacity: 1, y: 0 }, { delay: CUE, duration: 0.9, ease: EASE_OUT })}>
      <Glass style={GLASS} radius={34}>
        <Card className="relative h-full w-full" style={{ borderRadius: 22 }}>
          <div className="absolute inset-x-[30px] top-[28px] flex items-center">
            <span className="font-manrope text-[24px] font-semibold text-[#0b0d17]">{title}</span>
            <span className="ml-auto font-inter text-[16px]" style={{ color: MUTED }}>
              {caption}
            </span>
          </div>

          {items.map((item, i) => {
            const brand = brandFirst && i === 0;
            const lit = spot === i;
            return (
              <motion.div
                key={item.label}
                className="absolute inset-x-[18px] flex items-center gap-[16px] rounded-[16px] px-[14px]"
                style={{ top: ROW.top + i * (ROW.height + ROW.gap), height: ROW.height }}
                initial={v.reduced ? false : { opacity: 0, x: 24 }}
                animate={{
                  opacity: v.started ? 1 : 0,
                  x: 0,
                  backgroundColor: lit ? '#f3f8ff' : '#ffffff',
                  boxShadow: lit ? `inset 0 0 0 2px ${BLUE}` : 'inset 0 0 0 1.5px #eceff4',
                }}
                transition={{ opacity: { delay: CUE + 0.4 + i * 0.08, duration: 0.5 }, x: { delay: CUE + 0.4 + i * 0.08, ...POP }, default: { duration: 0.35 } }}
              >
                {brand ? (
                  <ZMark size={42} radius={12} />
                ) : (
                  <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-[#eceff6] font-manrope text-[20px] font-semibold text-[#3b4366]">
                    {/^\d/.test(item.label) ? <Users size={22} strokeWidth={2.2} /> : item.label[0]}
                  </span>
                )}
                <span className="flex w-[170px] flex-col gap-[6px]">
                  <span className="font-manrope text-[22px] font-semibold leading-none text-[#0b0d17]">{item.label}</span>
                  {item.note && (
                    <span className="font-inter text-[15px] leading-none" style={{ color: MUTED }}>
                      {item.note}
                    </span>
                  )}
                </span>

                {item.value === null ? (
                  <motion.span
                    className="flex items-center gap-[10px] rounded-full border-2 border-dashed border-[#b9c6de] px-[18px] py-[8px] font-manrope text-[18px] font-semibold text-[#6b7390]"
                    initial={v.reduced ? false : { opacity: 0 }}
                    animate={{ opacity: v.started ? 1 : 0 }}
                    transition={{ delay: CUE + 0.8 + i * 0.08 }}
                  >
                    <Lock size={18} strokeWidth={2.4} /> Get a quote
                  </motion.span>
                ) : (
                  <>
                    <span className="relative h-[16px] overflow-hidden rounded-full bg-[#eef1f6]" style={{ width: TRACK }}>
                      <motion.span
                        className="absolute inset-y-0 left-0 rounded-full"
                        style={{ backgroundColor: brand || lit ? BLUE : '#b9c6de' }}
                        initial={v.reduced ? false : { width: 0 }}
                        animate={{ width: v.started ? (TRACK * item.value) / max : 0 }}
                        transition={{ duration: 0.9, ease: EASE_OUT, delay: CUE + 0.6 + i * 0.08 }}
                      />
                    </span>
                    <span className="ml-auto font-manrope text-[24px] font-semibold text-[#0b0d17]">
                      {prefix}
                      <Count v={v} from={0} to={item.value} delay={CUE + 0.6 + i * 0.08} duration={1} />
                      {suffix}
                    </span>
                  </>
                )}
              </motion.div>
            );
          })}
        </Card>
      </Glass>
    </motion.div>
  );
}
