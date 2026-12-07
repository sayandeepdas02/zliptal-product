'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { EASE_OUT, POP, enter, type VisualState } from '@/components/marketing/landing/stage';
import { BLUE, Card, CheckDot, CUE, Glass, MUTED, SHADOW_SOFT, Tag, ZMark } from './kit';

/*
 * The "X vs Y" posts: the two tools face each other as cards, each row a
 * criterion from the article with both sides' answer. A spotlight walks down
 * the rows while the cover is on screen and ticks whichever side the article
 * says fits that criterion; the "vs" badge pulses between them. A name of
 * "Zliptal" gets the brand mark; any other name gets a neutral initial, so the
 * cover claims nothing about a real product's logo.
 */

export interface CompareRow {
  label: string;
  a: string;
  b: string;
  /** Which side the article favours for this criterion. */
  win: 'a' | 'b';
}

export interface CompareSide {
  name: string;
  tag: string;
}

const CARD = { top: 268, width: 510, height: 470 };
const LEFT = 60;
const RIGHT = 1200 - 60 - CARD.width;
const ROW = { top: 106, height: 70, gap: 10 };

function Logo({ name }: { name: string }) {
  if (name === 'Zliptal') return <ZMark size={48} radius={14} />;
  return (
    <span className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[14px] bg-[#eceff6] font-manrope text-[24px] font-semibold text-[#3b4366]">
      {name[0]}
    </span>
  );
}

export function CompareScene({
  v,
  a,
  b,
  rows,
  extra,
}: {
  v: VisualState;
  a: CompareSide;
  b: CompareSide;
  rows: readonly CompareRow[];
  /** An optional third name, shown as a small tag under the badge ("and Lever"). */
  extra?: string;
}) {
  const [spot, setSpot] = useState(-1);

  // Start on the first row once the cards have landed, then keep walking while the cover is on screen.
  useEffect(() => {
    if (!v.started) return;
    if (v.reduced) return setSpot(0);
    const first = setTimeout(() => setSpot(0), (CUE + 1.1) * 1000);
    return () => clearTimeout(first);
  }, [v.started, v.reduced]);
  useEffect(() => {
    if (!v.looping || spot < 0) return;
    const id = setTimeout(() => setSpot((s) => (s + 1) % rows.length), 1500);
    return () => clearTimeout(id);
  }, [v.looping, spot, rows.length]);

  const sides = [
    { side: a, key: 'a' as const, left: LEFT, from: -40 },
    { side: b, key: 'b' as const, left: RIGHT, from: 40 },
  ];

  return (
    <>
      {sides.map(({ side, key, left, from }) => (
        <motion.div key={key} {...enter(v, { opacity: 0, x: from }, { opacity: 1, x: 0 }, { delay: CUE, duration: 0.9, ease: EASE_OUT })}>
          <Glass style={{ left, top: CARD.top, width: CARD.width, height: CARD.height }} radius={34}>
            <Card className="relative h-full w-full" style={{ borderRadius: 22 }}>
              <div className="absolute inset-x-[24px] top-[22px] flex items-center gap-[14px]">
                <Logo name={side.name} />
                <span className="flex flex-col gap-[6px]">
                  <span className="font-manrope text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#0b0d17]">{side.name}</span>
                  <span className="font-inter text-[16px] leading-none" style={{ color: MUTED }}>
                    {side.tag}
                  </span>
                </span>
              </div>

              {rows.map((row, i) => {
                const win = row.win === key;
                const lit = spot === i;
                return (
                  <motion.div
                    key={row.label}
                    className="absolute inset-x-[16px] flex items-center gap-[12px] rounded-[16px] px-[16px]"
                    style={{ top: ROW.top + i * (ROW.height + ROW.gap), height: ROW.height }}
                    initial={v.reduced ? false : { opacity: 0, y: 14 }}
                    animate={{
                      opacity: v.started ? 1 : 0,
                      y: 0,
                      backgroundColor: lit && win ? '#f3f8ff' : '#ffffff',
                      boxShadow: lit && win ? `inset 0 0 0 2px ${BLUE}` : 'inset 0 0 0 1.5px #eceff4',
                    }}
                    transition={{ opacity: { delay: CUE + 0.5 + i * 0.09, duration: 0.5 }, y: { delay: CUE + 0.5 + i * 0.09, ...POP }, default: { duration: 0.35 } }}
                  >
                    <span className="flex flex-col gap-[6px]">
                      <span className="font-inter text-[15px] leading-none" style={{ color: MUTED }}>
                        {row.label}
                      </span>
                      <span className="font-manrope text-[22px] font-semibold leading-none text-[#0b0d17]">{key === 'a' ? row.a : row.b}</span>
                    </span>
                    <span className="ml-auto">
                      <CheckDot size={28} on={lit && win} />
                    </span>
                  </motion.div>
                );
              })}
            </Card>
          </Glass>
        </motion.div>
      ))}

      {/* The badge between the two cards. */}
      <motion.div
        className="absolute flex items-center justify-center rounded-full bg-white font-manrope text-[26px] font-semibold text-[#0b0d17]"
        style={{ left: 600 - 40, top: CARD.top + 168, width: 80, height: 80, boxShadow: '0 22px 44px -18px rgba(8, 38, 99, 0.6)' }}
        {...enter(v, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }, { ...POP, delay: CUE + 0.35 })}
      >
        <motion.span
          initial={false}
          animate={v.looping ? { scale: [1, 1.14, 1] } : { scale: 1 }}
          transition={v.looping ? { duration: 0.6, repeat: Infinity, repeatDelay: 1.4 } : { duration: 0.2 }}
        >
          vs
        </motion.span>
      </motion.div>
      {extra && (
        <motion.div
          className="absolute"
          style={{ left: 600 - 70, top: CARD.top + 262 }}
          {...enter(v, { opacity: 0, y: 10 }, { opacity: 1, y: 0 }, { ...POP, delay: CUE + 0.6 })}
        >
          <Tag className="relative" style={{ boxShadow: SHADOW_SOFT, padding: '8px 16px', fontSize: 18 }}>
            + {extra}
          </Tag>
        </motion.div>
      )}
    </>
  );
}
