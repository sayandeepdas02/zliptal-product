'use client';

import { motion } from 'motion/react';
import { EASE_OUT, POP, enter, type VisualState } from '@/components/marketing/landing/stage';
import { Card, CheckDot, CUE, Glass, IconTile, MUTED, SHADOW_SOFT, Tag } from './kit';
import type { LucideIcon } from 'lucide-react';

/*
 * The job-description and "how to hire" posts: a document being written. The
 * role's title heads a page whose lines draw in one by one, and the article's
 * key sections float beside it as ticked chips that bob gently while the cover
 * is on screen. Placeholder lines stand in for the prose, so the cover makes
 * no claim about any real job.
 */

const PAGE = { left: 120, top: 262, width: 560, height: 480 };
const LINE_W = [440, 380, 410, 300, 430, 350, 400];
const CHIP_AT = [
  { left: 640, top: 296 },
  { left: 720, top: 410 },
  { left: 660, top: 524 },
  { left: 740, top: 630 },
] as const;

export function DocScene({
  v,
  icon,
  heading,
  sub,
  sections,
}: {
  v: VisualState;
  icon: LucideIcon;
  heading: string;
  sub: string;
  /** Up to four section names from the article, shown as ticked chips. */
  sections: readonly string[];
}) {
  return (
    <>
      <motion.div {...enter(v, { opacity: 0, y: 40 }, { opacity: 1, y: 0 }, { delay: CUE, duration: 0.9, ease: EASE_OUT })}>
        <Glass style={PAGE} radius={34}>
          <Card className="relative h-full w-full" style={{ borderRadius: 22 }}>
            <div className="absolute inset-x-[30px] top-[28px] flex items-center gap-[16px]">
              <IconTile icon={icon} size={56} />
              <span className="flex flex-col gap-[8px]">
                <span className="font-manrope text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#0b0d17]">{heading}</span>
                <span className="font-inter text-[16px] leading-none" style={{ color: MUTED }}>
                  {sub}
                </span>
              </span>
            </div>

            <div className="absolute inset-x-[30px] top-[130px] flex flex-col gap-[22px]">
              {LINE_W.map((w, i) => (
                <motion.span
                  key={i}
                  className="block h-[13px] origin-left rounded-full"
                  style={{ width: w, backgroundColor: i === 0 || i === 4 ? '#cfd8ea' : '#e8ebf1' }}
                  initial={v.reduced ? false : { scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: v.started ? 1 : 0, opacity: v.started ? 1 : 0 }}
                  transition={{ duration: 0.6, ease: EASE_OUT, delay: CUE + 0.5 + i * 0.12 }}
                />
              ))}
              <motion.span
                className="mt-[6px] block h-[46px] w-[170px] rounded-[14px] bg-[#2d81ff]"
                initial={v.reduced ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: v.started ? 1 : 0, scale: 1 }}
                transition={{ ...POP, delay: CUE + 1.5 }}
              />
            </div>
          </Card>
        </Glass>
      </motion.div>

      {sections.slice(0, CHIP_AT.length).map((label, i) => (
        <motion.div
          key={label}
          className="absolute"
          style={CHIP_AT[i]}
          {...enter(v, { opacity: 0, x: 30, scale: 0.94 }, { opacity: 1, x: 0, scale: 1 }, { ...POP, delay: CUE + 0.9 + i * 0.14 })}
        >
          <motion.div
            animate={v.looping ? { y: [0, -8, 0] } : { y: 0 }}
            transition={v.looping ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.45 } : { duration: 0.2 }}
          >
            <Tag className="relative" style={{ boxShadow: SHADOW_SOFT }}>
              <CheckDot size={26} on={v.started} />
              {label}
            </Tag>
          </motion.div>
        </motion.div>
      ))}
    </>
  );
}
