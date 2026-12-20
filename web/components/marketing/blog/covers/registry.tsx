'use client';

import type { ReactNode } from 'react';
import type { VisualState } from '@/components/marketing/landing/stage';
import { HiringProcessScene } from './hiring-process';
import { ToolSortScene } from './tool-sort';
import { HubScene } from './hub';
import { FunnelScene } from './funnel';
import { EventStreamScene } from './event-stream';
import { StackScene } from './stack';
import { SystemOfRecordScene } from './system-of-record';
import { FallbackScene } from './fallback';
import { CompareScene } from './compare';
import { BarsScene } from './bars';
import { DocScene } from './doc';
import { ScoringScene } from './scoring';
import { PLAN_PRICING } from '@/lib/pricing';
import { SwitchScene, type SwitchPick } from './switch';
import { ShortlistScene } from './shortlist';
import { StackTypesScene } from './stack-types';
import { ArrowRightLeft, Banknote, Bot, Briefcase, Calculator, CalendarDays, ChartNoAxesColumn, Clock, ClipboardList, Code2, FileSearch, Gauge, Gift, HeartHandshake, Handshake, ListChecks, Mail, Megaphone, Scale, ScanSearch, Search, Send, ShieldCheck, Rocket, Sparkles, Target, Timer, UserRound, Users, Video, Wallet } from 'lucide-react';

/**
 * Which part of the painting a cover shows: `x`/`y` are the object-position
 * (and zoom origin) in percent, `zoom` scales in from there, `flip` mirrors it.
 * Covers zoom in from the top (y 0) so they stay on the blue sky and its
 * clouds; the valley would wash out the white cards and wires.
 */
export interface Sky {
  x: number;
  y: number;
  zoom: number;
  flip?: boolean;
}

export interface CoverSpec {
  /** The cover line, two short lines. It adds to the post's title (shown under the cover), so never repeats it. No em dashes. */
  lines: readonly [string, string];
  /** Cover line size in canvas px (66 by default); only the fallback shrinks it, to fit a long title. */
  size?: number;
  sky: Sky;
  Scene: (props: { v: VisualState }) => ReactNode;
}

/** The shortlists on the two "alternatives" covers, with each pick's "best for" tag from the article. */
const ASHBY_PICKS: readonly SwitchPick[] = [
  { name: 'Zliptal', tag: 'Flat price', hue: 'blue', icon: Sparkles },
  { name: 'Greenhouse', tag: 'Structured hiring', hue: 'violet', icon: ClipboardList },
  { name: 'Lever', tag: 'ATS plus CRM', hue: 'teal', icon: HeartHandshake },
  { name: 'Workable', tag: 'Job-board reach', hue: 'orange', icon: Megaphone },
];
const GREENHOUSE_PICKS: readonly SwitchPick[] = [
  { name: 'Zliptal', tag: 'AI scoring', hue: 'blue', icon: Sparkles },
  { name: 'Ashby', tag: 'Analytics-led', hue: 'violet', icon: ChartNoAxesColumn },
  { name: 'Lever', tag: 'ATS plus CRM', hue: 'teal', icon: HeartHandshake },
  { name: 'Workable', tag: 'Job-board reach', hue: 'orange', icon: Megaphone },
];

const LEVER_PICKS: readonly SwitchPick[] = [
  { name: 'Zliptal', tag: 'Flat price', hue: 'blue', icon: Sparkles },
  { name: 'Ashby', tag: 'Analytics-led', hue: 'violet', icon: ChartNoAxesColumn },
  { name: 'Greenhouse', tag: 'Structured hiring', hue: 'teal', icon: ClipboardList },
  { name: 'Workable', tag: 'Job-board reach', hue: 'orange', icon: Megaphone },
];
const DOVER_PICKS: readonly SwitchPick[] = [
  { name: 'Zliptal', tag: 'Flat price', hue: 'blue', icon: Sparkles },
  { name: 'Binary', tag: 'Lightweight', hue: 'violet', icon: ClipboardList },
  { name: 'Ashby', tag: 'Analytics-led', hue: 'teal', icon: ChartNoAxesColumn },
  { name: 'Workable', tag: 'Job-board reach', hue: 'orange', icon: Megaphone },
];
const GEM_PICKS: readonly SwitchPick[] = [
  { name: 'Zliptal', tag: 'ATS and sourcing', hue: 'blue', icon: Sparkles },
  { name: 'Juicebox', tag: 'AI search', hue: 'violet', icon: ClipboardList },
  { name: 'Wellfound', tag: 'Startup reach', hue: 'orange', icon: Megaphone },
  { name: 'Ashby', tag: 'Analytics-led', hue: 'teal', icon: ChartNoAxesColumn },
];
const SEEKOUT_PICKS: readonly SwitchPick[] = [
  { name: 'Zliptal', tag: 'Sourcing and ATS', hue: 'blue', icon: Sparkles },
  { name: 'Juicebox', tag: 'AI search', hue: 'violet', icon: ClipboardList },
  { name: 'Gem', tag: 'Sourcing and CRM', hue: 'teal', icon: HeartHandshake },
  { name: 'Findem', tag: 'Talent graph', hue: 'orange', icon: Megaphone },
];
const LINKEDIN_PICKS: readonly SwitchPick[] = [
  { name: 'Zliptal', tag: 'Sourcing and ATS', hue: 'blue', icon: Sparkles },
  { name: 'Juicebox', tag: 'AI search', hue: 'violet', icon: ClipboardList },
  { name: 'Wellfound', tag: 'Startup reach', hue: 'teal', icon: HeartHandshake },
  { name: 'SeekOut', tag: 'Deep search', hue: 'orange', icon: Megaphone },
];
const ICIMS_PICKS: readonly SwitchPick[] = [
  { name: 'Zliptal', tag: 'Published price', hue: 'blue', icon: Sparkles },
  { name: 'Greenhouse', tag: 'Structured hiring', hue: 'violet', icon: ClipboardList },
  { name: 'Ashby', tag: 'Analytics-led', hue: 'teal', icon: ChartNoAxesColumn },
  { name: 'Workable', tag: 'Job-board reach', hue: 'orange', icon: Megaphone },
];
const SMART_PICKS: readonly SwitchPick[] = [
  { name: 'Zliptal', tag: 'Flat price', hue: 'blue', icon: Sparkles },
  { name: 'Workable', tag: 'Job-board reach', hue: 'orange', icon: Megaphone },
  { name: 'Ashby', tag: 'Analytics-led', hue: 'violet', icon: ChartNoAxesColumn },
  { name: 'Breezy HR', tag: 'Flat plans', hue: 'teal', icon: HeartHandshake },
];
const BUDGET_PICKS: readonly SwitchPick[] = [
  { name: 'Zliptal', tag: 'Flat price', hue: 'blue', icon: Sparkles },
  { name: 'Breezy HR', tag: 'Flat plans', hue: 'teal', icon: HeartHandshake },
  { name: 'Manatal', tag: 'Per user', hue: 'violet', icon: ClipboardList },
  { name: 'Workable', tag: 'Job-board reach', hue: 'orange', icon: Megaphone },
];

/** Covers by post slug. A post without one gets `fallbackCover`. */
export const COVERS: Record<string, CoverSpec> = {
  'how-to-improve-recruitment-process': {
    lines: ['Hire faster,', 'keep the bar.'],
    sky: { x: 50, y: 0, zoom: 1.3 },
    Scene: HiringProcessScene,
  },
  'metaview-alternatives': {
    lines: ['Nine alternatives,', 'by tool type.'],
    sky: { x: 30, y: 0, zoom: 1.7 },
    Scene: ToolSortScene,
  },
  'tools-that-integrate-with-greenhouse': {
    lines: ['Greenhouse,', 'at the center.'],
    sky: { x: 100, y: 0, zoom: 1.5 },
    Scene: HubScene,
  },
  'greenhouse-hris-integrations': {
    lines: ['Greenhouse', 'to your HRIS.'],
    sky: { x: 95, y: 5, zoom: 1.45 },
    Scene: HubScene,
  },
  'tools-that-integrate-with-lever': {
    lines: ['Lever, across', 'the whole funnel.'],
    sky: { x: 30, y: 0, zoom: 1.45, flip: true },
    Scene: FunnelScene,
  },
  'tools-that-integrate-with-ashby': {
    lines: ["Ashby's API,", 'put to work.'],
    sky: { x: 55, y: 0, zoom: 1.6 },
    Scene: EventStreamScene,
  },
  'tools-that-integrate-with-bamboohr': {
    lines: ['BambooHR,', 'fully stacked.'],
    sky: { x: 75, y: 0, zoom: 1.35, flip: true },
    Scene: StackScene,
  },
  'ashby-alternatives': {
    lines: ['Life after', 'Ashby.'],
    sky: { x: 10, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <SwitchScene v={v} from="Ashby" note="ATS · analytics-led" picks={ASHBY_PICKS} />,
  },
  'greenhouse-alternatives': {
    lines: ['Life after', 'Greenhouse.'],
    sky: { x: 65, y: 0, zoom: 1.45, flip: true },
    Scene: ({ v }) => <SwitchScene v={v} from="Greenhouse" note="ATS · structured hiring" picks={GREENHOUSE_PICKS} />,
  },
  'best-applicant-tracking-systems': {
    lines: ['Ten ATS,', 'one shortlist.'],
    sky: { x: 40, y: 0, zoom: 1.55, flip: true },
    Scene: ShortlistScene,
  },
  'recruiting-software': {
    lines: ['One guide to all', 'recruiting software.'],
    sky: { x: 90, y: 0, zoom: 1.35 },
    Scene: StackTypesScene,
  },
  'tools-that-integrate-with-sap-successfactors': {
    lines: ['12 tools for', 'SuccessFactors.'],
    sky: { x: 85, y: 0, zoom: 1.5 },
    Scene: SystemOfRecordScene,
  },
  'ashby-vs-lever': {
    lines: ['Two ATS,', 'one CRM question.'],
    sky: { x: 50, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <CompareScene
        v={v}
        a={{ name: 'Ashby', tag: 'All-in-one, analytics-led' }}
        b={{ name: 'Lever', tag: 'ATS and CRM as one' }}
        rows={[
        { label: 'Price shown', a: '$300 to $900', b: 'Quote only', win: 'a' },
        { label: 'Recruiting CRM', a: 'One module', b: 'Core of the product', win: 'b' },
        { label: 'Reporting', a: 'Custom dashboards', b: 'Dashboards', win: 'a' },
        { label: 'AI on applicants', a: 'Assists, never ranks', b: 'Sorts by fit', win: 'b' },
        ]}
      />
    ),
  },
  'greenhouse-vs-lever': {
    lines: ['Structure or', 'relationships.'],
    sky: { x: 95, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => (
      <CompareScene
        v={v}
        a={{ name: 'Greenhouse', tag: 'Structured hiring' }}
        b={{ name: 'Lever', tag: 'ATS and CRM as one' }}
        rows={[
        { label: 'Price shown', a: 'Quote only', b: 'Quote only', win: 'a' },
        { label: 'Interview kits', a: 'Core plan', b: 'Not described', win: 'a' },
        { label: 'Talent CRM', a: 'Sourcing and CRM', b: 'ATS and CRM in one', win: 'b' },
        { label: 'AI', a: 'Notetaker, matching', b: 'Screening, summaries', win: 'b' },
        ]}
      />
    ),
  },
  'ashby-vs-greenhouse': {
    lines: ['Analytics or', 'structure?'],
    sky: { x: 30, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <CompareScene
        v={v}
        a={{ name: 'Ashby', tag: 'Analytics-led' }}
        b={{ name: 'Greenhouse', tag: 'Structured hiring' }}
        rows={[
        { label: 'Price shown', a: 'From $300', b: 'Quote only', win: 'a' },
        { label: 'Interview kits', a: 'Scorecards', b: 'Kits and scorecards', win: 'b' },
        { label: 'Reporting', a: 'Custom dashboards', b: 'Reporting in Core', win: 'a' },
        { label: 'Integrations', a: '250+', b: 'Hundreds', win: 'b' },
        ]}
      />
    ),
  },
  'greenhouse-vs-lever-vs-ashby': {
    lines: ['Three ATS,', 'one fit.'],
    sky: { x: 60, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <CompareScene
        v={v}
        a={{ name: 'Greenhouse', tag: 'Structured hiring' }}
        b={{ name: 'Ashby', tag: 'Analytics-led' }} extra={'Lever'}
        rows={[
        { label: 'Best for', a: 'Interview process', b: 'Funnel analytics', win: 'b' },
        { label: 'Price shown', a: 'Quote only', b: 'From $300', win: 'b' },
        { label: 'Interview kits', a: 'Built in', b: 'Scorecards', win: 'a' },
        { label: 'CRM', a: 'Sourcing module', b: 'Built in', win: 'b' },
        ]}
      />
    ),
  },
  'juicebox-vs-gem': {
    lines: ['Sourcing,', 'head to head.'],
    sky: { x: 15, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <CompareScene
        v={v}
        a={{ name: 'Juicebox', tag: 'AI search sourcing' }}
        b={{ name: 'Gem', tag: 'Sourcing and CRM' }}
        rows={[
        { label: 'Starts with', a: 'A search prompt', b: 'A talent pool', win: 'a' },
        { label: 'Outreach', a: 'Sequences', b: 'Sequences', win: 'b' },
        { label: 'Pipeline', a: 'Light', b: 'Full CRM', win: 'b' },
        { label: 'Setup', a: 'Minutes', b: 'Longer', win: 'a' },
        ]}
      />
    ),
  },
  'per-seat-vs-flat-price-ats': {
    lines: ['Seats or', 'one flat price?'],
    sky: { x: 40, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <CompareScene
        v={v}
        a={{ name: 'Per seat', tag: 'Pay per login' }}
        b={{ name: 'Flat price', tag: 'Unlimited team' }}
        rows={[
        { label: '3 people', a: 'Cheaper', b: 'Same price', win: 'a' },
        { label: '10 people', a: 'Climbs', b: 'Same price', win: 'b' },
        { label: '25 people', a: 'Climbs again', b: 'Same price', win: 'b' },
        { label: 'Surprises', a: 'Add a seat, pay', b: 'None', win: 'b' },
        ]}
      />
    ),
  },
  'ats-vs-crm': {
    lines: ['Applicants,', 'then prospects.'],
    sky: { x: 25, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <CompareScene
        v={v}
        a={{ name: 'ATS', tag: 'People who applied' }}
        b={{ name: 'CRM', tag: 'People you want later' }}
        rows={[
        { label: 'Starts with', a: 'An open job', b: 'A person', win: 'a' },
        { label: 'Core job', a: 'Pipeline to offer', b: 'Keep a pool warm', win: 'b' },
        { label: 'Key data', a: 'Resumes, scorecards', b: 'Notes, outreach', win: 'a' },
        { label: 'Pays off when', a: 'Hiring now', b: 'Hiring repeatedly', win: 'b' },
        ]}
      />
    ),
  },
  'ashby-pricing': {
    lines: ['Ashby, priced', 'by headcount.'],
    sky: { x: 60, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <BarsScene v={v} title={'Ashby Foundations'} caption={'Per month, by employees'} prefix={'$'} suffix={''} items={[{ label: '1 to 10', value: 300, note: 'employees' }, { label: '11 to 25', value: 400, note: 'employees' }, { label: '26 to 50', value: 500, note: 'employees' }, { label: '51 to 75', value: 700, note: 'employees' }, { label: '76 to 100', value: 900, note: 'employees' }]} />
    ),
  },
  'lever-pricing': {
    lines: ['Quote only,', 'so ask well.'],
    sky: { x: 15, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => (
      <BarsScene v={v} title={'Published prices'} caption={'Per month, entry plan'} prefix={'$'} suffix={''} items={[{ label: 'Zliptal Pro', value: null }, { label: 'Lever', value: null }, { label: 'Greenhouse', value: null }, { label: 'Ashby', value: 300, note: '1 to 10 people' }, { label: 'Breezy HR', value: 157, note: 'billed annually' }]} />
    ),
  },
  'greenhouse-pricing': {
    lines: ['Greenhouse,', 'three tiers.'],
    sky: { x: 85, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => (
      <BarsScene v={v} title={'Greenhouse plans'} caption={'Per month'} prefix={'$'} suffix={''} items={[{ label: 'Core', value: null, note: 'Bring structure' }, { label: 'Plus', value: null, note: 'Optimize' }, { label: 'Pro', value: null, note: 'Manage complexity' }, { label: 'Ashby', value: 300, note: 'for comparison' }, { label: 'Workable', value: 299, note: 'for comparison' }]} />
    ),
  },
  'workable-pricing': {
    lines: ['Workable,', 'by company size.'],
    sky: { x: 35, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <BarsScene v={v} title={'Workable Standard'} caption={'Per month, billed annually'} prefix={'$'} suffix={''} items={[{ label: '1 to 20', value: 299, note: 'employees' }, { label: '21 to 50', value: 419, note: 'employees' }, { label: 'Premier', value: 599, note: '1 to 20 employees' }, { label: 'Enterprise', value: 719, note: '1 to 20 employees' }]} />
    ),
  },
  'ats-pricing': {
    lines: ['12 ATS,', '12 price tags.'],
    sky: { x: 70, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <BarsScene v={v} title={'Entry price'} caption={'Per month, published'} prefix={'$'} suffix={''} items={[{ label: 'Manatal', value: 15, note: 'per user' }, { label: 'Breezy HR', value: 157, note: 'billed annually' }, { label: 'Workable', value: 299, note: '1 to 20 employees' }, { label: 'Ashby', value: 300, note: '1 to 10 employees' }, { label: 'Greenhouse', value: null }]} />
    ),
  },
  'cheapest-ats-for-small-business': {
    lines: ['Cheap, then', 'real cost.'],
    sky: { x: 80, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <BarsScene v={v} title={'Cheapest first'} caption={'Entry price per month'} prefix={'$'} suffix={''} items={[{ label: 'Manatal', value: 15, note: 'per user' }, { label: 'Zliptal Pro', value: 39, note: 'flat, unlimited team' }, { label: 'Breezy HR', value: 157, note: 'billed annually' }, { label: 'Workable', value: 299, note: '1 to 20 employees' }, { label: 'Ashby', value: 300, note: '1 to 10 employees' }]} />
    ),
  },
  'best-ats-for-small-business': {
    lines: ['Small team,', 'right ATS.'],
    sky: { x: 60, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <BarsScene v={v} title={'By company size'} caption={'Entry price per month'} prefix={'$'} suffix={''} items={[{ label: 'TalentHR', value: 0, note: 'up to 10 users' }, { label: 'Zliptal Pro', value: 39, note: 'flat, unlimited team' }, { label: 'Breezy HR', value: 157, note: 'billed annually' }, { label: 'BambooHR', value: 250, note: '25 or fewer staff' }, { label: 'Workable', value: 299, note: '1 to 20 employees' }]} />
    ),
  },
  'which-ats-do-yc-startups-use': {
    lines: ['What startups', 'really use.'],
    sky: { x: 50, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <BarsScene v={v} title={'ATS behind careers pages'} caption={'Share of 967 startups'} prefix={''} suffix={'%'} items={[{ label: 'Ashby', value: 39 }, { label: 'Greenhouse', value: 13 }, { label: 'Gem', value: 8 }, { label: 'Workable', value: 7 }, { label: 'Lever', value: 4 }]} />
    ),
  },
  'ai-resume-screening': {
    lines: ['Scored,', 'with reasons.'],
    sky: { x: 55, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <ScoringScene v={v} job={'Senior engineer'} />,
  },
  'best-ai-recruiting-tools': {
    lines: ['AI that', 'earns its keep.'],
    sky: { x: 20, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <ScoringScene v={v} job={'Hiring pipeline'} />,
  },
  'software-engineer-job-description': {
    lines: ['Write the role,', 'then the bar.'],
    sky: { x: 40, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Code2} heading={'Software engineer'} sub={'Job description'} sections={['Impact in 90 days', 'Salary range', 'Stack and team', 'Hiring process']} />,
  },
  'gtm-engineer-job-description': {
    lines: ['Describe the', 'GTM engineer.'],
    sky: { x: 75, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={Rocket} heading={'GTM engineer'} sub={'Job description'} sections={['Revenue systems', 'Salary range', 'Tools they use', 'Hiring process']} />,
  },
  'how-to-write-a-job-description': {
    lines: ['Write one', 'people finish.'],
    sky: { x: 10, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Briefcase} heading={'Job description'} sub={'Template'} sections={['Clear title', 'Pay range', 'Must-haves only', 'How to apply']} />,
  },
  'how-to-hire-a-software-engineer': {
    lines: ['Hire an', 'engineer.'],
    sky: { x: 60, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Code2} heading={'Hiring plan'} sub={'Software engineer'} sections={['Define the role', 'Source', 'Interview loop', 'Offer']} />,
  },
  'how-to-hire-your-first-engineer': {
    lines: ['Your first', 'engineer.'],
    sky: { x: 30, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={UserRound} heading={'Hiring plan'} sub={'First engineer'} sections={['Scope the role', 'Where to find them', 'Test the work', 'Close']} />,
  },
  'how-to-hire-a-founding-engineer': {
    lines: ['The founding', 'engineer.'],
    sky: { x: 85, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Rocket} heading={'Hiring plan'} sub={'Founding engineer'} sections={['Equity and pay', 'Founder fit', 'Work sample', 'Close']} />,
  },
  'how-to-hire-a-gtm-engineer': {
    lines: ['The GTM', 'engineer.'],
    sky: { x: 45, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={Rocket} heading={'Hiring plan'} sub={'GTM engineer'} sections={['Define the role', 'Source', 'Case task', 'Offer']} />,
  },
  'juicebox-alternatives': {
    lines: ['Life after', 'Juicebox.'],
    sky: { x: 50, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <SwitchScene v={v} from={'Juicebox'} note={'Sourcing · AI search'} picks={LEVER_PICKS} />,
  },
  'workable-alternatives': {
    lines: ['Life after', 'Workable.'],
    sky: { x: 25, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <SwitchScene v={v} from={'Workable'} note={'ATS · job-board reach'} picks={LEVER_PICKS} />,
  },
  'binary-alternatives': {
    lines: ['Life after', 'Binary.'],
    sky: { x: 75, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <SwitchScene v={v} from={'Binary'} note={'ATS · hiring'} picks={BUDGET_PICKS} />,
  },
  'lever-alternatives': {
    lines: ['Life after', 'Lever.'],
    sky: { x: 20, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <SwitchScene v={v} from={'Lever'} note={'ATS · CRM-led'} picks={LEVER_PICKS} />,
  },
  'breezy-hr-alternatives': {
    lines: ['Beyond', 'Breezy HR.'],
    sky: { x: 45, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <SwitchScene v={v} from={'Breezy HR'} note={'ATS · flat plans'} picks={BUDGET_PICKS} />,
  },
  'jazzhr-alternatives': {
    lines: ['Past the', 'job cap.'],
    sky: { x: 70, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <SwitchScene v={v} from={'JazzHR'} note={'ATS · annual plans'} picks={BUDGET_PICKS} />,
  },
  'teamtailor-alternatives': {
    lines: ['Brand-led,', 'or lean?'],
    sky: { x: 35, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <SwitchScene v={v} from={'Teamtailor'} note={'ATS · employer brand'} picks={LEVER_PICKS} />,
  },
  'best-ats-for-startups': {
    lines: ['Ten ATS,', 'one startup.'],
    sky: { x: 55, y: 0, zoom: 1.55 },
    Scene: ShortlistScene,
  },
  'best-ats-for-saas-companies': {
    lines: ['Built for', 'SaaS teams.'],
    sky: { x: 15, y: 0, zoom: 1.55, flip: true },
    Scene: ShortlistScene,
  },
  'best-ats-for-b2b-companies': {
    lines: ['B2B hiring,', 'shortlisted.'],
    sky: { x: 80, y: 0, zoom: 1.55 },
    Scene: ShortlistScene,
  },
  'best-ats-for-ai-startups': {
    lines: ['AI startups,', 'shortlisted.'],
    sky: { x: 35, y: 0, zoom: 1.55, flip: true },
    Scene: ShortlistScene,
  },
  'best-hiring-platform-for-startups': {
    lines: ['Pick the', 'hiring platform.'],
    sky: { x: 65, y: 0, zoom: 1.55 },
    Scene: ShortlistScene,
  },
  'best-hiring-tools-for-startups': {
    lines: ['The startup', 'hiring stack.'],
    sky: { x: 90, y: 0, zoom: 1.55, flip: true },
    Scene: ShortlistScene,
  },
  'best-recruiting-software-for-lean-teams': {
    lines: ['Lean teams,', 'sharp tools.'],
    sky: { x: 25, y: 0, zoom: 1.55 },
    Scene: ShortlistScene,
  },
  'hiring-software-for-solo-founders': {
    lines: ['Solo founder,', 'one tool.'],
    sky: { x: 70, y: 0, zoom: 1.55, flip: true },
    Scene: ShortlistScene,
  },
  'best-candidate-sourcing-tools': {
    lines: ['Find them', 'before they apply.'],
    sky: { x: 45, y: 0, zoom: 1.5 },
    Scene: StackTypesScene,
  },
  'what-is-an-applicant-tracking-system': {
    lines: ['What an ATS', 'actually does.'],
    sky: { x: 60, y: 0, zoom: 1.45, flip: true },
    Scene: FunnelScene,
  },
  'ai-engineer-job-description': {
    lines: ['AI engineer,', 'scoped first.'],
    sky: { x: 40, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Briefcase} heading={'AI engineer'} sub={'Job description'} sections={['Problem to solve', 'Must-haves', 'Interview loop', 'Pay range']} />,
  },
  'ai-hiring-bias-audit': {
    lines: ['Check the', 'impact ratio.'],
    sky: { x: 20, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={ScanSearch} heading={'Four-fifths rule'} sub={'Bias audit'} sections={['Selection rates', 'Impact ratio', 'Flags below 0.8', 'Next steps']} />,
  },
  'ai-hiring-compliance-checklist': {
    lines: ['Before 2027,', 'check your tools.'],
    sky: { x: 65, y: 0, zoom: 1.45 },
    Scene: ({ v }) => <DocScene v={v} icon={ShieldCheck} heading={'AI hiring'} sub={'Compliance checklist'} sections={['Inventory tools', 'Name decision makers', 'Candidate notice', 'Human review']} />,
  },
  'ai-hiring-laws': {
    lines: ['AI hiring laws,', 'with dates.'],
    sky: { x: 50, y: 0, zoom: 1.4 },
    Scene: ({ v }) => <DocScene v={v} icon={Scale} heading={'AI hiring laws'} sub={'NYC, IL, CA, CO, EU'} sections={['NYC Local Law 144', 'Illinois HB 3773', 'Colorado SB 26-189', 'EU AI Act']} />,
  },
  'ai-interview-tools': {
    lines: ['AI interviews,', 'and when to skip.'],
    sky: { x: 80, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Video} heading={'AI interview tools'} sub={'Three types'} sections={['Notetakers', 'Async video', 'AI interviewers', 'Skills tests']} />,
  },
  'ashby-vs-workable': {
    lines: ['Same price,', 'different strengths.'],
    sky: { x: 45, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <CompareScene
        v={v}
        a={{ name: 'Ashby', tag: 'Analytics-led' }}
        b={{ name: 'Workable', tag: 'Job-board reach' }}
        rows={[
          { label: 'Built around', a: 'All-in-one, analytics', b: 'Job boards and AI agents', win: 'a' },
          { label: 'Yearly at 11 to 25', a: '$4,320', b: '$5,028', win: 'a' },
          { label: 'Numeric AI score', a: 'Criteria, no number', b: 'Score out of 100', win: 'b' },
          { label: 'Trial', a: 'Not mentioned', b: '15 days, no card', win: 'b' },
        ]}
      />
    ),
  },
  'best-ai-applicant-tracking-system': {
    lines: ['AI that', 'shows its work.'],
    sky: { x: 30, y: 0, zoom: 1.55, flip: true },
    Scene: ({ v }) => <ScoringScene v={v} job={'Account executive'} />,
  },
  'best-ats-for-engineering-hiring': {
    lines: ['Engineers, screened', 'stage by stage.'],
    sky: { x: 60, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Target} heading={'Technical screen'} sub={'Stage by stage'} sections={['Resume screen', 'Coding test', 'Take-home', 'Panel feedback']} />,
  },
  'best-ats-for-high-volume-hiring': {
    lines: ['Applicants per', 'reviewer hour.'],
    sky: { x: 55, y: 0, zoom: 1.5 },
    Scene: FunnelScene,
  },
  'best-ats-for-remote-teams': {
    lines: ['Hiring across', 'time zones.'],
    sky: { x: 70, y: 0, zoom: 1.5, flip: true },
    Scene: HubScene,
  },
  'best-ats-for-seed-stage-startups': {
    lines: ['Your first', '10 hires.'],
    sky: { x: 50, y: 0, zoom: 1.5 },
    Scene: ShortlistScene,
  },
  'best-ats-for-series-a-startups': {
    lines: ['Past 30 people,', 'one system.'],
    sky: { x: 35, y: 0, zoom: 1.5 },
    Scene: StackScene,
  },
  'best-ats-for-tech-companies': {
    lines: ['Engineers and', 'everyone else.'],
    sky: { x: 15, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Code2} heading={'Engineering pipeline'} sub={'Tech companies'} sections={['Resume screen', 'Take-home', 'Coding test', 'Panel feedback']} />,
  },
  'best-ats-with-unlimited-users': {
    lines: ['Unlimited users,', 'read the fine print.'],
    sky: { x: 90, y: 0, zoom: 1.4, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={Users} heading={'Unlimited users'} sub={'Claim checklist'} sections={['Seat caps', 'Hidden add-ons', 'Guest roles', 'Price at 25 users']} />,
  },
  'binary-vs-ashby': {
    lines: ['Lightweight or', 'all-in-one?'],
    sky: { x: 70, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <CompareScene
        v={v}
        a={{ name: 'Binary', tag: 'Lightweight ATS' }}
        b={{ name: 'Ashby', tag: 'All-in-one' }}
        rows={[
          { label: 'Starting price', a: '$0 plan, then $49 a month', b: '$300 a month', win: 'a' },
          { label: 'Price basis', a: 'Flat, unlimited seats', b: 'Headcount band', win: 'a' },
          { label: 'Reporting', a: 'Basic from Starter', b: 'Custom dashboards', win: 'b' },
          { label: 'CRM and sourcing', a: 'Chrome extension', b: 'Built in', win: 'b' },
        ]}
      />
    ),
  },
  'boolean-search-for-recruiters': {
    lines: ['Boolean strings,', 'copy and paste.'],
    sky: { x: 25, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Search} heading={'Boolean search'} sub={'Copy-paste strings'} sections={['AND, OR, NOT', 'X-ray search', 'GitHub search', 'Plain-English search']} />,
  },
  'chatgpt-prompts-for-recruiters': {
    lines: ['Thirty prompts,', 'six to avoid.'],
    sky: { x: 95, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={Sparkles} heading={'ChatGPT prompts'} sub={'For recruiters'} sections={['Job posts', 'Outreach', 'Interview questions', 'Rejections']} />,
  },
  'cheapest-ats-with-ai-screening': {
    lines: ['Cheap, with', 'AI screening.'],
    sky: { x: 55, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <ScoringScene v={v} job={'Office manager'} />,
  },
  'cost-per-hire': {
    lines: ['What each hire', 'really costs.'],
    sky: { x: 60, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={Wallet} heading={'Cost per hire'} sub={'Spend divided by hires'} sections={['The formula', 'Recruiting costs', 'Median vs average', 'Lower it']} />,
  },
  'do-i-need-an-ats': {
    lines: ['Spreadsheet,', 'or an ATS?'],
    sky: { x: 40, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <CompareScene
        v={v}
        a={{ name: 'Spreadsheet', tag: 'Free and manual' }}
        b={{ name: 'ATS', tag: 'Built for pipelines' }}
        rows={[
          { label: 'Works for', a: 'A few open roles', b: 'Steady hiring', win: 'b' },
          { label: 'Shared notes', a: 'Manual', b: 'Built in', win: 'b' },
          { label: 'Cost', a: 'Free', b: 'Paid plan', win: 'a' },
          { label: 'Hiring records', a: 'Hard to keep', b: 'Kept per candidate', win: 'b' },
        ]}
      />
    ),
  },
  'dover-alternatives': {
    lines: ['Life after', 'Dover.'],
    sky: { x: 85, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <SwitchScene v={v} from={'Dover'} note={'ATS · $0 plan'} picks={DOVER_PICKS} />,
  },
  'easiest-ats-to-use': {
    lines: ['Sign-up to', 'first live job.'],
    sky: { x: 30, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={Clock} heading={'First live job'} sub={'Setup steps'} sections={['Create the role', 'Add the form', 'Share the link', 'Review applicants']} />,
  },
  'employee-referral-program': {
    lines: ['Referral program,', 'in a template.'],
    sky: { x: 50, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={HeartHandshake} heading={'Referral program'} sub={'Policy template'} sections={['How to start', 'Bonus amount', 'Legal and tax', 'Track rewards']} />,
  },
  'explainable-ai-hiring': {
    lines: ['A score you', 'can read.'],
    sky: { x: 45, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <ScoringScene v={v} job={'Product manager'} />,
  },
  'free-ats': {
    lines: ['Free ATS,', 'and where it caps.'],
    sky: { x: 75, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Gift} heading={'Free ATS plans'} sub={'What the caps are'} sections={['Job limits', 'Seat limits', 'Free trials', 'Upgrade cost']} />,
  },
  'gem-alternatives': {
    lines: ['Life after', 'Gem.'],
    sky: { x: 20, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <SwitchScene v={v} from={'Gem'} note={'Sourcing · CRM'} picks={GEM_PICKS} />,
  },
  'gem-pricing': {
    lines: ['Gem, priced', 'by headcount.'],
    sky: { x: 85, y: 0, zoom: 1.4, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={Calculator} heading={'Gem pricing'} sub={'Headcount bands'} sections={['Standard seats', 'AI-Powered seats', 'Add-ons', 'Quote checklist']} />,
  },
  'hiring-plan-template': {
    lines: ['A 12-month', 'hiring plan.'],
    sky: { x: 55, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={CalendarDays} heading={'Hiring plan'} sub={'12-month headcount'} sections={['Link hires to goals', 'Sequence roles', 'Check capacity', 'Run it all year']} />,
  },
  'how-to-choose-an-ats': {
    lines: ['Fifteen questions', 'before you sign.'],
    sky: { x: 60, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={ListChecks} heading={'ATS questions'} sub={'Scored one-page RFP'} sections={['Pricing and contract', 'Product and AI', 'Operations and trust', 'Score the answers']} />,
  },
  'how-to-find-passive-candidates': {
    lines: ['Passive candidates,', 'beyond LinkedIn.'],
    sky: { x: 10, y: 0, zoom: 1.5, flip: true },
    Scene: StackTypesScene,
  },
  'how-to-handle-too-many-applicants': {
    lines: ['300 applicants,', 'one triage.'],
    sky: { x: 70, y: 0, zoom: 1.5, flip: true },
    Scene: FunnelScene,
  },
  'how-to-hire-a-product-manager': {
    lines: ['The product', 'manager hire.'],
    sky: { x: 35, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Target} heading={'Product manager'} sub={'Hiring plan'} sections={['Do you need one', 'Work sample', 'Interview loop', 'Red flags']} />,
  },
  'how-to-hire-an-ai-engineer': {
    lines: ['The AI engineer,', 'tested on work.'],
    sky: { x: 50, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={Bot} heading={'AI engineer'} sub={'Hiring playbook'} sections={['Scorecard first', 'Two-hour work sample', 'Four-stage loop', 'Red flags']} />,
  },
  'how-to-hire-your-first-sales-rep': {
    lines: ['Your first', 'sales rep.'],
    sky: { x: 65, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Handshake} heading={'First sales rep'} sub={'AE, SDR or founder-led'} sections={['Readiness check', 'Structure the pay', 'Work sample', 'Check references']} />,
  },
  'how-to-spot-ai-generated-resumes': {
    lines: ['Spot the fake', 'applicants.'],
    sky: { x: 85, y: 0, zoom: 1.45, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={FileSearch} heading={'Applicant check'} sub={'Verify in layers'} sections={['Signals to check', 'Cheapest checks first', 'Detector scores', 'One-page checklist']} />,
  },
  'ats-hidden-costs': {
    lines: ['The price', 'behind the price.'],
    sky: { x: 45, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Banknote} heading={'Hidden costs'} sub={'Ten to check'} sections={['AI credits', 'Add-ons', 'Renewals', 'Exit fees']} />,
  },
  'import-candidates-csv-ats': {
    lines: ['Import', 'without the mess.'],
    sky: { x: 45, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={ClipboardList} heading={'CSV import'} sub={'Step by step'} sections={['Clean the file', 'Map columns', 'Test batch', 'Check counts']} />,
  },
  'how-to-switch-ats': {
    lines: ['Switch ATS,', 'keep the pipeline.'],
    sky: { x: 45, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={ArrowRightLeft} heading={'Switch ATS'} sub={'Five steps'} sections={['Export your data', 'Map stages', 'Run both in parallel', 'Cut over']} />,
  },
  'icims-alternatives': {
    lines: ['Life after', 'iCIMS.'],
    sky: { x: 55, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <SwitchScene v={v} from={'iCIMS'} note={'Enterprise ATS'} picks={ICIMS_PICKS} />,
  },
  'icims-pricing': {
    lines: ['Quote only,', 'three years out.'],
    sky: { x: 30, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Banknote} heading={'iCIMS cost'} sub={'Three-year worksheet'} sections={['Contract length', 'Implementation', 'Company size', 'Three-year total']} />,
  },
  'interview-scorecard-template': {
    lines: ['One scorecard,', 'three anchors.'],
    sky: { x: 20, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={ClipboardList} heading={'Interview scorecard'} sub={'Ratings with anchors'} sections={['Rating scale', 'Role criteria', 'Evidence notes', 'Debrief']} />,
  },
  'january-hiring-surge': {
    lines: ['Ready for', 'January.'],
    sky: { x: 90, y: 0, zoom: 1.45 },
    Scene: ({ v }) => <DocScene v={v} icon={Timer} heading={'January surge'} sub={'Two-week plan'} sections={['Scorecards', 'Job posts', 'Application form', 'Templates']} />,
  },
  'job-description-templates': {
    lines: ['Twelve roles,', 'annotated.'],
    sky: { x: 5, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Briefcase} heading={'Job descriptions'} sub={'12 startup roles'} sections={['Clear title', 'Pay range', 'Must-haves only', 'How to apply']} />,
  },
  'lever-vs-workable': {
    lines: ['CRM first, or', 'AI sourcing?'],
    sky: { x: 60, y: 0, zoom: 1.5 },
    Scene: ({ v }) => (
      <CompareScene
        v={v}
        a={{ name: 'Lever', tag: 'CRM-first ATS' }}
        b={{ name: 'Workable', tag: 'AI sourcing and job boards' }}
        rows={[
          { label: 'Built around', a: 'ATS and CRM in one', b: 'ATS and job distribution', win: 'a' },
          { label: 'Starting price', a: 'Quote only', b: '$299 a month, annual', win: 'b' },
          { label: 'Job boards', a: 'Not stated', b: '200+', win: 'b' },
          { label: 'AI screening', a: 'Included in core plan', b: 'Credit per candidate', win: 'a' },
        ]}
      />
    ),
  },
  'linkedin-recruiter-alternatives': {
    lines: ['LinkedIn Recruiter,', 'what each seat costs.'],
    sky: { x: 75, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <SwitchScene v={v} from={'LinkedIn Recruiter'} note={'Sourcing · per seat'} picks={LINKEDIN_PICKS} />,
  },
  'pay-transparency-laws-by-state': {
    lines: ['Salary ranges,', 'where required.'],
    sky: { x: 20, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Banknote} heading={'Job posting'} sub={'Pay transparency'} sections={['States that require it', 'Employer size', 'Remote roles', 'What to post']} />,
  },
  'recruiter-cold-email-compliance': {
    lines: ['Cold email,', 'checked by country.'],
    sky: { x: 50, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={Mail} heading={'Cold email'} sub={'Recruiter compliance'} sections={['CAN-SPAM', 'GDPR', 'UK PECR', 'CASL']} />,
  },
  'recruiting-outreach-message-templates': {
    lines: ['Twelve messages,', 'copy and send.'],
    sky: { x: 40, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Send} heading={'Outreach messages'} sub={'12 templates'} sections={['First touch', 'Follow-ups', 'Referrals', 'Polite declines']} />,
  },
  'recruitment-crm': {
    lines: ['Recruitment CRM,', 'or ATS too?'],
    sky: { x: 35, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={Users} heading={'Recruitment CRM'} sub={'Or an ATS, or both'} sections={['The difference', 'Need both?', 'When a CRM pays off', 'A CRM-lite routine']} />,
  },
  'seekout-alternatives': {
    lines: ['Life after', 'SeekOut.'],
    sky: { x: 50, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <SwitchScene v={v} from={'SeekOut'} note={'Sourcing · enterprise'} picks={SEEKOUT_PICKS} />,
  },
  'smartrecruiters-alternatives': {
    lines: ['Enterprise tools,', 'small-team fit.'],
    sky: { x: 30, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <SwitchScene v={v} from={'SmartRecruiters'} note={'Enterprise ATS'} picks={SMART_PICKS} />,
  },
  'smartrecruiters-pricing': {
    lines: ['Quote only,', 'six factors set it.'],
    sky: { x: 70, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={Calculator} heading={'SmartRecruiters quote'} sub={'What sets the price'} sections={['Headcount or seats', 'Modules', 'Winston AI', 'Contract term']} />,
  },
  'structured-interviews': {
    lines: ['Same questions,', 'same scale.'],
    sky: { x: 10, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Scale} heading={'Structured interview'} sub={'Seven steps'} sections={['Same questions', 'Written scale', 'Score each answer', 'Keep the scores']} />,
  },
  'time-to-hire': {
    lines: ['Days from contact', 'to offer.'],
    sky: { x: 60, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Gauge} heading={'Time to hire'} sub={'Measure it right'} sections={['Time to fill vs hire', 'Benchmarks', 'Worked example', 'Five metrics']} />,
  },
  'when-to-hire-your-first-recruiter': {
    lines: ['Your first', 'recruiter?'],
    sky: { x: 80, y: 0, zoom: 1.5, flip: true },
    Scene: ({ v }) => <DocScene v={v} icon={UserRound} heading={'First recruiter'} sub={'Decision framework'} sections={['Hires per year', 'Founder time', 'Agency break-even', 'ATS first']} />,
  },
  'where-to-post-jobs-for-startups': {
    lines: ['Twenty channels,', 'ranked.'],
    sky: { x: 40, y: 0, zoom: 1.5 },
    Scene: ({ v }) => <DocScene v={v} icon={Megaphone} heading={'Job channels'} sub={'Ranked by cost and quality'} sections={['Tier 1: start here', 'Tier 2: role fit', 'Tier 3: usually skip', 'Your channel mix']} />,
  },
};

/** A post without its own cover: the title as the cover line (split near the middle) over the brand mark. */
export function fallbackCover(title: string): CoverSpec {
  const words = title.split(/\s+/);
  let split = 1;
  let best = Infinity;
  for (let i = 1; i < words.length; i++) {
    const diff = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
    if (diff < best) {
      best = diff;
      split = i;
    }
  }
  const lines = [words.slice(0, split).join(' '), words.slice(split).join(' ')] as const;
  // Manrope semibold averages about half an em per character; keep the longer line inside ~1080px.
  const longest = Math.max(...lines.map((line) => line.length));
  return {
    lines,
    size: Math.min(66, Math.floor(1080 / (longest * 0.52))),
    sky: { x: 50, y: 0, zoom: 1.4 },
    Scene: FallbackScene,
  };
}
