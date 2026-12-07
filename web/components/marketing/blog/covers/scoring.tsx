'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { EASE_OUT, POP, enter, type VisualState } from '@/components/marketing/landing/stage';
import { BLUE, Avatar, Bar, Card, Count, CUE, Glass, MUTED, SHADOW_SOFT, Tag } from './kit';

/*
 * The AI screening and AI recruiting posts: applicants being scored against a
 * job. Each row's score counts up and its bar fills, best first; a scan line
 * sweeps the list again while the cover is on screen and the top row lights.
 * Names are initials only and the reasoning lines are placeholders, so the
 * cover shows the idea (every applicant scored, with a reason) and no real person.
 */

const GLASS = { left: 130, top: 262, width: 940, height: 480 };
const ROW = { top: 84, height: 68, gap: 10 };
const PEOPLE = [
  { initials: 'AK', tone: 0, score: 94 },
  { initials: 'MR', tone: 1, score: 87 },
  { initials: 'JT', tone: 2, score: 76 },
  { initials: 'SL', tone: 3, score: 61 },
  { initials: 'DP', tone: 4, score: 48 },
];

export function ScoringScene({ v, job }: { v: VisualState; job: string }) {
  const [spot, setSpot] = useState(-1);

  useEffect(() => {
    if (!v.started) return;
    if (v.reduced) return setSpot(0);
    const id = setTimeout(() => setSpot(0), (CUE + 1.6) * 1000);
    return () => clearTimeout(id);
  }, [v.started, v.reduced]);
  useEffect(() => {
    if (!v.looping || spot < 0) return;
    const id = setTimeout(() => setSpot((s) => (s + 1) % PEOPLE.length), 1200);
    return () => clearTimeout(id);
  }, [v.looping, spot]);

  return (
    <>
      <motion.div {...enter(v, { opacity: 0, y: 40 }, { opacity: 1, y: 0 }, { delay: CUE, duration: 0.9, ease: EASE_OUT })}>
        <Glass style={GLASS} radius={34}>
          <Card className="relative h-full w-full" style={{ borderRadius: 22 }}>
            <div className="absolute inset-x-[30px] top-[28px] flex items-center">
              <span className="font-manrope text-[24px] font-semibold text-[#0b0d17]">{job}</span>
              <span className="ml-auto font-inter text-[16px]" style={{ color: MUTED }}>
                Fit score, with reasoning
              </span>
            </div>

            {PEOPLE.map((p, i) => {
              const lit = spot === i;
              return (
                <motion.div
                  key={p.initials}
                  className="absolute inset-x-[18px] flex items-center gap-[16px] rounded-[16px] px-[16px]"
                  style={{ top: ROW.top + i * (ROW.height + ROW.gap), height: ROW.height }}
                  initial={v.reduced ? false : { opacity: 0, x: 24 }}
                  animate={{
                    opacity: v.started ? 1 : 0,
                    x: 0,
                    backgroundColor: lit ? '#f3f8ff' : '#ffffff',
                    boxShadow: lit ? `inset 0 0 0 2px ${BLUE}` : 'inset 0 0 0 1.5px #eceff4',
                  }}
                  transition={{ opacity: { delay: CUE + 0.4 + i * 0.09, duration: 0.5 }, x: { delay: CUE + 0.4 + i * 0.09, ...POP }, default: { duration: 0.35 } }}
                >
                  <Avatar initials={p.initials} tone={p.tone} size={50} />
                  <span className="flex w-[300px] flex-col gap-[10px]">
                    <Bar width={150 - (i % 3) * 20} height={12} />
                    <Bar width={260 - (i % 2) * 40} height={9} className="bg-[#f0f2f6]" />
                  </span>
                  <span className="relative h-[14px] overflow-hidden rounded-full bg-[#eef1f6]" style={{ width: 230 }}>
                    <motion.span
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{ backgroundColor: i < 2 ? BLUE : '#b9c6de' }}
                      initial={v.reduced ? false : { width: 0 }}
                      animate={{ width: v.started ? (230 * p.score) / 100 : 0 }}
                      transition={{ duration: 0.9, ease: EASE_OUT, delay: CUE + 0.6 + i * 0.09 }}
                    />
                  </span>
                  <span className="ml-auto w-[56px] text-right font-manrope text-[26px] font-semibold text-[#0b0d17]">
                    <Count v={v} from={0} to={p.score} delay={CUE + 0.6 + i * 0.09} duration={1} />
                  </span>
                </motion.div>
              );
            })}
          </Card>
        </Glass>
      </motion.div>

      <motion.div
        className="absolute"
        style={{ left: 760, top: 230 }}
        {...enter(v, { opacity: 0, y: 12, scale: 0.94 }, { opacity: 1, y: 0, scale: 1 }, { ...POP, delay: CUE + 0.5 })}
      >
        <Tag className="relative" style={{ boxShadow: SHADOW_SOFT }}>
          <Sparkles size={22} strokeWidth={2.4} color={BLUE} />
          Every applicant scored
        </Tag>
      </motion.div>
    </>
  );
}
