import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  Briefcase,
  Code2,
  FileSignature,
  Globe,
  Landmark,
  Radar,
  Search,
  Settings2,
  Share2,
  TrendingUp,
  Users,
  Video,
  Workflow,
  Layers,
} from 'lucide-react';

/*
 * Copy for the product, use-case and feature pages (/product/*, /use-cases/*, /features/*).
 * One record per page; the shared template in ./page-template.tsx renders them all. These are
 * first drafts: keep every claim true to the product (see landing/content.ts PRODUCT cards and
 * lib/pricing), and keep the house style: sentence case, no em dashes, no prices, never "free".
 */

export type PageGroup = 'product' | 'use-cases' | 'features';

export interface PageItem {
  title: string;
  body: string;
}

/** A reading section: a heading, short paragraphs, an optional bullet list and an optional link. */
export interface PageSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Shown after the bullets, as a closing paragraph. */
  closing?: string;
  link?: { label: string; href: string };
}

export interface PageFaq {
  q: string;
  a: string;
}

export interface PageContent {
  group: PageGroup;
  slug: string;
  /** Short name for the nav, footer and "related" cards. */
  name: string;
  icon: LucideIcon;
  /** The pill above the H1. */
  pill: string;
  /** The H1. */
  title: string;
  lead: string;
  /** The page's <title> (the layout appends " · Zliptal") and meta description. */
  metaTitle: string;
  metaDescription: string;
  /** Plan that unlocks it, when it isn't on every plan. */
  plan?: 'Max';
  highlightsTitle: string;
  highlights: PageItem[];
  /** Optional longer copy shown under the highlights. */
  sections?: PageSection[];
  stepsTitle: string;
  steps: PageItem[];
  /** "group/slug" keys of the pages to link under "Keep exploring". */
  related: string[];
  faq: PageFaq[];
}

export const GROUP_META: Record<PageGroup, { label: string; basePath: string }> = {
  product: { label: 'Product', basePath: '/product' },
  'use-cases': { label: 'Use cases', basePath: '/use-cases' },
  features: { label: 'Features', basePath: '/features' },
};

const PRODUCT_PAGES: PageContent[] = [
  {
    group: 'product',
    slug: 'recruiting-software',
    name: 'Recruiting software',
    icon: Layers,
    pill: 'Recruiting software',
    title: 'Recruiting software for small teams, from job post to offer',
    lead: 'Zliptal brings your job board, applicant tracking, AI screening, interviews and offers into one workspace, with sourcing and referrals when you are ready to add them. Built for teams without a dedicated recruiter.',
    metaTitle: 'Recruiting software for small teams',
    metaDescription:
      'Zliptal is recruiting software for small teams: job board, applicant tracking, AI screening with written reasons, interviews and offers, with unlimited team members.',
    highlightsTitle: 'What you get in one workspace',
    highlights: [
      { title: 'A job board and careers page', body: 'Publish every open role on a page of your own, with custom application questions, and collect applications in one place.' },
      { title: 'Applicant tracking', body: 'Move each applicant through stages you name yourself, with team notes on every candidate.' },
      { title: 'AI screening you can check', body: 'Every applicant is scored against the job, and the score comes with the reasons behind it, so you can see why someone ranked where they did.' },
      { title: 'Interviews and offers', body: 'Schedule interviews, collect feedback and send an offer that the candidate accepts online.' },
      { title: 'Sourcing and referrals', body: 'On the Max plan, find people who have not applied with plain English search, and track referrals from your network.' },
      { title: 'Unlimited team members', body: 'Invite every hiring manager. Every plan includes unlimited jobs, candidates and team members.' },
    ],
    sections: [
      {
        title: 'Do you actually need recruiting software?',
        paragraphs: [
          'If you hire one or two people a year, probably not. A spreadsheet and a shared inbox will do the job, and buying software for it is a distraction.',
          'It starts to pay for itself when hiring stops being a side task. These are the signs that you have outgrown the spreadsheet:',
        ],
        bullets: [
          'Several roles are open at the same time, and you lose track of who is at which stage.',
          'More than two people interview, and feedback ends up scattered across email, chat and sticky notes.',
          'Applicants wait more than a week for a reply because nobody has time to read the pile.',
          'A hiring manager asks why you passed on someone, and you cannot remember.',
          'You keep rediscovering good people you spoke to months ago.',
        ],
        closing: 'If two or three of those sound familiar, one tool that holds the whole process will save you more time than it costs.',
      },
      {
        title: 'What Zliptal covers, stage by stage',
        paragraphs: ['Recruiting software is a wide category, so here is exactly what you get and where it sits in the hiring process.'],
        bullets: [
          'Attract: a job board and careers page in your brand color, custom application questions (including recorded video answers), and an embed for your own website.',
          'Screen: every applicant is scored against the job when they apply, so you read the strongest ones first.',
          'Interview: schedule interviews on Google Calendar, add team notes and collect feedback on the candidate in one place.',
          'Decide and hire: send an offer and see whether it was accepted, declined or expired.',
          'Find people who have not applied: on the Max plan, search in plain English, save people to lists and send outreach that ends in your pipeline.',
          'Learn what works: see where candidates wait longest and which sources bring the people you hire.',
        ],
      },
      {
        title: 'How the AI screening works',
        paragraphs: [
          'When someone applies, Zliptal reads the application against the job and gives it a score from 0 to 10. Next to the score you get a short written summary, the strengths it found and the concerns it noticed.',
          'The reasons matter more than the number. They let you check the reading yourself, explain a decision to a hiring manager and catch the cases where the score is wrong.',
          'The score is a starting point for your review. It does not reject anyone for you, and the decision stays with your team.',
        ],
      },
      {
        title: 'Who it suits, and who should look elsewhere',
        paragraphs: ['Zliptal is built for small teams, and it is honest about the edges of that.'],
        bullets: [
          'A good fit: teams of roughly 1 to 50 people, founders and office managers who hire without a recruiter, and hiring managers who want one simple place to work.',
          'A good fit: teams that want a flat plan with unlimited jobs, candidates and team members, so adding a hiring manager costs nothing extra.',
          'Look elsewhere if you need an HRIS or payroll. Zliptal does not hold employee records.',
          'Look elsewhere if you rely on deep native integrations. Today they are limited to email, webhooks and Google Calendar.',
          'Look elsewhere if you run a recruitment agency, hire for a large enterprise or fill hourly roles in high volume.',
        ],
        closing: 'If you are weighing it against other tools, our guide compares ten of them side by side, with prices read from each vendor.',
        link: { label: 'Read the best recruiting software guide', href: '/blog/recruiting-software' },
      },
    ],
    stepsTitle: 'How hiring works in Zliptal',
    steps: [
      { title: 'Post the job', body: 'Write the role, add your questions and publish it to your job board.' },
      { title: 'Review scored applicants', body: 'Read the AI score and its reasons, add team notes and move people through your stages.' },
      { title: 'Interview and hire', body: 'Book interviews, gather feedback and send the offer from the same screen.' },
    ],
    related: ['product/ats', 'product/job-board', 'product/talent-sourcing'],
    faq: [
      { q: 'What is recruiting software?', a: 'Recruiting software is any tool that helps a company find, assess, interview and hire people. It includes applicant tracking systems, recruiting CRMs, sourcing tools and AI screening. Zliptal covers applicant tracking, screening and the job board, with sourcing on the Max plan.' },
      { q: 'Who is Zliptal for?', a: 'Teams of about 1 to 50 people who hire without a dedicated recruiter, such as founders, office managers and hiring managers who need one simple place to run hiring.' },
      { q: 'Who is it not for?', a: 'Zliptal has no HRIS or payroll, and its integrations are limited to email, webhooks and Google Calendar. It is not built for recruitment agencies, enterprise hiring or high-volume hourly hiring, so those teams are better served by other tools.' },
      { q: 'How is it priced?', a: 'Plans are flat, with unlimited jobs, candidates and team members. See the pricing page for the current plans.' },
      { q: 'How does it compare with other recruiting software?', a: 'Our guide to the best recruiting software compares ten tools across applicant tracking, sourcing, AI screening and recruiting CRM, with prices read from each vendor.' },
    ],
  },
  {
    group: 'product',
    slug: 'ats',
    name: 'Applicant tracking (ATS)',
    icon: Workflow,
    pill: 'Applicant tracking',
    title: 'An ATS your whole team will actually use',
    lead: 'Move every applicant through one pipeline of your own stages, with team notes and an AI match score on each, so nobody has to dig through a spreadsheet.',
    metaTitle: 'Applicant tracking system (ATS) for lean teams',
    metaDescription:
      'Zliptal is a simple applicant tracking system: one pipeline with your own stages, team notes, interviews, offers and an AI match score on every applicant.',
    highlightsTitle: 'Everything applicants need, in one pipeline',
    highlights: [
      { title: 'Your own stages', body: 'Name the stages to match how you hire, then drag candidates from one to the next.' },
      { title: 'AI match score', body: 'Each applicant is scored against the job when they apply, so the strongest rise to the top.' },
      { title: 'Team notes', body: 'Leave notes on a candidate so everyone who hires sees the same context.' },
      { title: 'Interviews and feedback', body: 'Schedule interviews and collect feedback on the candidate, instead of across scattered threads.' },
      { title: 'Offers', body: 'Draft an offer, send it to the candidate and see whether it was accepted, declined or expired.' },
      { title: 'Unlimited team members', body: 'Invite everyone who hires. Every plan includes unlimited jobs, candidates and team members.' },
    ],
    stepsTitle: 'From application to offer',
    steps: [
      { title: 'Applications land in your pipeline', body: 'Candidates apply on your job board or careers page and appear in your first stage.' },
      { title: 'Review and move', body: 'Read the AI match score and your team’s notes, then move people forward or out.' },
      { title: 'Interview and decide', body: 'Schedule interviews, gather feedback and send an offer to the person you pick.' },
    ],
    related: ['product/job-board', 'product/analytics', 'features/candidate-onboarding'],
    faq: [
      { q: 'Can I customise the hiring stages?', a: 'Yes. You set the stages of your pipeline to match how your team hires.' },
      { q: 'Is there a limit on jobs or candidates?', a: 'No. Every plan includes unlimited jobs, candidates and team members.' },
      { q: 'Can I bring in candidates I already have?', a: 'Yes. Bulk import brings candidates and jobs in from a CSV file.' },
    ],
  },
  {
    group: 'product',
    slug: 'job-board',
    name: 'Job board',
    icon: Briefcase,
    pill: 'Job board',
    title: 'Post a job once and start collecting applications today',
    lead: 'Publish every open role to your own job board. Candidates apply in a few minutes and land straight in your pipeline.',
    metaTitle: 'Job board for your open roles',
    metaDescription:
      'Publish jobs to your own Zliptal job board, share a link to each role and collect applications straight into your applicant tracking pipeline.',
    highlightsTitle: 'A job board that is yours',
    highlights: [
      { title: 'One page per role', body: 'Each job gets its own application page and link you can share anywhere.' },
      { title: 'Straight into the ATS', body: 'Applications arrive in your pipeline with nothing to copy across.' },
      { title: 'Custom application forms', body: 'Ask the questions that matter, including a recorded video answer, a file upload or a link.' },
      { title: 'Your careers page', body: 'Show every open role on a careers page in your brand color.' },
      { title: 'Embed on your site', body: 'Put your job board on your own website.' },
      { title: 'Track where applicants come from', body: 'See which sources bring candidates, so you know where to post next.' },
    ],
    stepsTitle: 'Live in three steps',
    steps: [
      { title: 'Write the job', body: 'Add the title, description and the questions you want candidates to answer.' },
      { title: 'Publish', body: 'Your job goes live on your board with a link you can share.' },
      { title: 'Review applicants', body: 'Every application is scored and waiting in your pipeline.' },
    ],
    related: ['product/ats', 'features/careers-website', 'features/video-application-forms'],
    faq: [
      { q: 'Does Zliptal post to LinkedIn for me?', a: 'No. You can mark a job as posted to LinkedIn so your team can see where it is live, but posting is manual.' },
      { q: 'Can I add my own questions?', a: 'Yes. Application forms support your own questions, video answers, file uploads and links.' },
      { q: 'Do I need a developer?', a: 'No. Jobs and your careers page go live without one.' },
    ],
  },
  {
    group: 'product',
    slug: 'talent-sourcing',
    name: 'Talent sourcing',
    icon: Search,
    pill: 'Talent sourcing',
    title: 'Find the people who have not applied yet',
    lead: 'Describe who you want in plain English, get matching candidates with a transparent match score, and reach out from the same screen.',
    metaTitle: 'Talent sourcing with TalentGPT',
    metaDescription:
      'Describe the candidate you want in plain English and TalentGPT finds matching people with a match score. Build lists, send outreach and move people into your ATS.',
    plan: 'Max',
    highlightsTitle: 'Outbound hiring without the busywork',
    highlights: [
      { title: 'Search in plain English', body: 'Say who you are looking for and TalentGPT turns it into search criteria you can adjust.' },
      { title: 'Transparent match score', body: 'See how well each person fits what you asked for.' },
      { title: 'Lists', body: 'Save promising people into lists you can come back to.' },
      { title: 'Outreach campaigns', body: 'Write and send outreach to a list from the same place you found it.' },
      { title: 'Move into the ATS', body: 'Convert a sourced contact into a candidate when they are ready to talk.' },
      { title: 'Export to CSV', body: 'Take your sourced contacts with you whenever you need them.' },
    ],
    stepsTitle: 'From search to conversation',
    steps: [
      { title: 'Describe the role', body: 'Type who you want, in your own words.' },
      { title: 'Review matches', body: 'Scan the results, check the match score and save the best into a list.' },
      { title: 'Reach out', body: 'Send outreach, then convert replies into candidates in your pipeline.' },
    ],
    related: ['features/sourcing-talent-and-outbound', 'product/ats', 'use-cases/talent-acquisition'],
    faq: [
      { q: 'Which plan includes talent sourcing?', a: 'Talent sourcing is part of the Max plan, including Lifetime. Sourcing actions use AI credits.' },
      { q: 'What are AI credits?', a: 'Credits power AI actions like talent sourcing and outreach drafts. They are included in your plan and you can buy more.' },
      { q: 'Does it replace my ATS?', a: 'No. It feeds it. Sourced people move into your pipeline as candidates.' },
    ],
  },
  {
    group: 'product',
    slug: 'analytics',
    name: 'Analytics',
    icon: BarChart3,
    pill: 'Analytics',
    title: 'See exactly where your hiring slows down',
    lead: 'Pipeline conversion, time in each stage and the sources that bring your best hires, all drawn from the candidates already in your ATS.',
    metaTitle: 'Hiring analytics and pipeline reporting',
    metaDescription:
      'Track pipeline conversion, time in each stage and source quality with Zliptal analytics, so you know where hiring slows down and which channels work.',
    highlightsTitle: 'Reports built from your real pipeline',
    highlights: [
      { title: 'Pipeline conversion', body: 'See how many candidates make it from one stage to the next.' },
      { title: 'Time in each stage', body: 'Spot the stage where candidates wait the longest.' },
      { title: 'Source quality', body: 'Find out which sources bring the people you actually hire.' },
      { title: 'Funnel at a glance', body: 'Watch candidates move from applied to hired across your open roles.' },
      { title: 'No setup', body: 'Analytics read from your ATS, so there is nothing to connect or maintain.' },
      { title: 'Sourcing analytics', body: 'Track how your outreach is performing alongside the rest of your hiring.' },
    ],
    stepsTitle: 'Answers, not spreadsheets',
    steps: [
      { title: 'Hire as usual', body: 'Move candidates through your pipeline the way you already do.' },
      { title: 'Open analytics', body: 'The numbers update from your pipeline data.' },
      { title: 'Act on it', body: 'Fix the slow stage or put more effort into the source that works.' },
    ],
    related: ['product/ats', 'use-cases/finance', 'use-cases/talent-acquisition'],
    faq: [
      { q: 'Do I need to connect another tool?', a: 'No. Analytics use the data already in your Zliptal pipeline.' },
      { q: 'Does it cover sourcing too?', a: 'Yes. Talent sourcing has its own analytics for your outreach.' },
      { q: 'Can I send events to my own tools?', a: 'Yes. Outbound webhooks send events to your endpoint on Pro and Max.' },
    ],
  },
  {
    group: 'product',
    slug: 'referrals',
    name: 'Referrals',
    icon: Share2,
    pill: 'Referrals',
    title: 'Let your network send you people worth meeting',
    lead: 'Share a referral link for any open role, see who applied through it and track each referrer’s reward.',
    metaTitle: 'Candidate referrals',
    metaDescription:
      'Share a referral link for any open role, see who applied through it and track each referrer’s reward, all inside your Zliptal pipeline.',
    plan: 'Max',
    highlightsTitle: 'Referrals without the spreadsheet',
    highlights: [
      { title: 'A link for every role', body: 'Generate a referral link for any open job and share it with your team and network.' },
      { title: 'Attribution built in', body: 'Candidates who apply through a link are tied to the person who referred them.' },
      { title: 'Reward tracking', body: 'Keep track of what each referrer has earned.' },
      { title: 'In your pipeline', body: 'Referred candidates sit in the same pipeline as everyone else, marked by source.' },
      { title: 'Source analytics', body: 'See how referrals compare with your other channels.' },
      { title: 'Works with your careers page', body: 'Referral links lead to the same application page candidates already know.' },
    ],
    stepsTitle: 'How a referral works',
    steps: [
      { title: 'Create a link', body: 'Pick a role and get a referral link for it.' },
      { title: 'Share it', body: 'Your team and network pass it to people they would vouch for.' },
      { title: 'Track the result', body: 'See who applied, who was hired and what the referrer earned.' },
    ],
    related: ['product/analytics', 'product/job-board', 'use-cases/talent-acquisition'],
    faq: [
      { q: 'Which plan includes referrals?', a: 'Referrals are part of the Max plan, including Lifetime.' },
      { q: 'Do referrers need an account?', a: 'A referral link is a public link, so the person applying does not need one.' },
      { q: 'Can I see referrals next to other sources?', a: 'Yes. Referred candidates are tagged by source in your pipeline and analytics.' },
    ],
  },
];

const USE_CASE_PAGES: PageContent[] = [
  {
    group: 'use-cases',
    slug: 'software-engineering',
    name: 'Software engineering',
    icon: Code2,
    pill: 'Software engineering',
    title: 'Hire engineers without losing weeks to a slow process',
    lead: 'Great engineers are rarely on the market for long. Zliptal helps you screen quickly, keep every interviewer on the same page and reach people who are not applying.',
    metaTitle: 'Hiring software engineers',
    metaDescription:
      'Hire software engineers faster with AI match scores, a pipeline built around your technical stages, interview feedback and sourcing for passive candidates.',
    highlightsTitle: 'Built for technical hiring',
    highlights: [
      { title: 'Stages that match your loop', body: 'Create stages for a recruiter chat, technical screen, take-home and final round.' },
      { title: 'AI match score', body: 'Let the score point you at the strongest engineers in a big applicant pile.' },
      { title: 'Portfolio and code links', body: 'Ask for a GitHub profile, a file or a link right in the application form.' },
      { title: 'Interview feedback', body: 'Collect feedback from each interviewer in the candidate’s record.' },
      { title: 'Source passive talent', body: 'Search for engineers who have not applied and reach out directly.' },
      { title: 'Referrals from your team', body: 'Engineers tend to know engineers. Give your team a link to share.' },
    ],
    stepsTitle: 'A typical engineering hire',
    steps: [
      { title: 'Open the role', body: 'Publish the job with your own questions and a link to share.' },
      { title: 'Screen and interview', body: 'Review scored applicants, then run each round with feedback captured.' },
      { title: 'Make the offer', body: 'Send an offer from the candidate’s record when the team agrees.' },
    ],
    related: ['product/ats', 'product/talent-sourcing', 'product/referrals'],
    faq: [
      { q: 'Can candidates share code samples?', a: 'Yes. Application forms can ask for a file upload or a link.' },
      { q: 'Can I hire for several engineering roles at once?', a: 'Yes. There is no limit on jobs or candidates.' },
      { q: 'How do I find engineers who have not applied?', a: 'Use talent sourcing, available on the Max plan.' },
    ],
  },
  {
    group: 'use-cases',
    slug: 'sales',
    name: 'Sales',
    icon: TrendingUp,
    pill: 'Sales',
    title: 'Fill sales roles fast and see who can really sell',
    lead: 'Sales hiring is high volume and time sensitive. Zliptal screens applicants for you, lets candidates pitch on video and shows which channels bring your best reps.',
    metaTitle: 'Hiring sales teams',
    metaDescription:
      'Fill sales roles quickly with AI-scored applicants, video application questions and source analytics that show which channels bring your best reps.',
    highlightsTitle: 'Built for high-volume hiring',
    highlights: [
      { title: 'Score every applicant', body: 'Sort a large pool by match score instead of reading every application.' },
      { title: 'Video pitch', body: 'Ask candidates to record a short answer and hear how they communicate before the first call.' },
      { title: 'Fast pipeline moves', body: 'Move people through your stages quickly and keep nobody waiting.' },
      { title: 'Source analytics', body: 'Learn which channels bring the reps who get hired.' },
      { title: 'Outbound sourcing', body: 'Go find experienced sellers directly when job posts are not enough.' },
      { title: 'Team notes', body: 'Sales leaders and founders can compare notes on the same candidate.' },
    ],
    stepsTitle: 'Filling a sales team',
    steps: [
      { title: 'Post once, collect many', body: 'Publish the role and let applications arrive in your pipeline.' },
      { title: 'Hear them pitch', body: 'Review video answers for the candidates with the best match.' },
      { title: 'Learn what works', body: 'Check analytics to see where your best hires came from.' },
    ],
    related: ['features/video-application-forms', 'product/analytics', 'product/talent-sourcing'],
    faq: [
      { q: 'Can candidates record a video answer?', a: 'Yes. Application forms can ask for a recorded video answer.' },
      { q: 'Can I handle hundreds of applicants?', a: 'Yes. The AI match score helps you find the strongest ones first.' },
      { q: 'Can I see which source brings the best reps?', a: 'Yes. Analytics show the sources behind your hires.' },
    ],
  },
  {
    group: 'use-cases',
    slug: 'product-management',
    name: 'Product management',
    icon: Layers,
    pill: 'Product management',
    title: 'Hire product managers who can show their thinking',
    lead: 'Product roles are about judgment. Zliptal lets you ask for case studies, links and video answers, and keeps your team’s opinions in one place.',
    metaTitle: 'Hiring product managers',
    metaDescription:
      'Hire product managers with application forms that collect case studies, links and video answers, plus team notes and AI match scores in one pipeline.',
    highlightsTitle: 'See the thinking, not just the resume',
    highlights: [
      { title: 'Case study uploads', body: 'Ask for a document, a portfolio link or a short write-up in the application.' },
      { title: 'Video answers', body: 'Have candidates explain a product decision out loud.' },
      { title: 'AI match score', body: 'Use the score to prioritise a long list of applicants.' },
      { title: 'Cross-team notes', body: 'Engineering and design leads can add their view to the same record.' },
      { title: 'Interview feedback', body: 'Capture what each interviewer thought while it is fresh.' },
      { title: 'Source passive talent', body: 'Find product people who are happy where they are and start a conversation.' },
    ],
    stepsTitle: 'A product hire in practice',
    steps: [
      { title: 'Ask better questions', body: 'Build an application form with a case study and a video answer.' },
      { title: 'Review together', body: 'Collect notes from product, engineering and design in one place.' },
      { title: 'Decide and offer', body: 'Compare feedback and send an offer to the right person.' },
    ],
    related: ['features/video-application-forms', 'product/ats', 'product/talent-sourcing'],
    faq: [
      { q: 'Can candidates attach a portfolio?', a: 'Yes. Forms can ask for a file upload or a link.' },
      { q: 'Can several people review the same candidate?', a: 'Yes. Team members can add notes and feedback to the candidate’s record.' },
      { q: 'Can I hire several PMs at once?', a: 'Yes. Jobs and candidates are unlimited on every plan.' },
    ],
  },
  {
    group: 'use-cases',
    slug: 'finance',
    name: 'Finance',
    icon: Landmark,
    pill: 'Finance',
    title: 'Know what hiring really costs and where it pays off',
    lead: 'Finance teams want predictable hiring. Zliptal gives you pipeline numbers, source quality and a clear record of every offer.',
    metaTitle: 'Hiring for finance teams',
    metaDescription:
      'Give finance visibility into hiring: pipeline conversion, source quality, offer records and unlimited seats on a plan that is easy to budget.',
    highlightsTitle: 'Visibility for the people who watch the budget',
    highlights: [
      { title: 'Pipeline numbers', body: 'See how many candidates are at each stage across your open roles.' },
      { title: 'Source quality', body: 'Find the channels that produce hires, and stop spending on the ones that do not.' },
      { title: 'Offer records', body: 'Offers store the salary, currency, equity, employment type and start date.' },
      { title: 'Offer status', body: 'See whether an offer is draft, sent, accepted, declined or expired.' },
      { title: 'Unlimited seats', body: 'Add finance and leadership without paying per user.' },
      { title: 'Hiring finance roles', body: 'Run your own search for accountants, analysts and controllers in the same pipeline.' },
    ],
    stepsTitle: 'How finance stays in the loop',
    steps: [
      { title: 'Invite finance', body: 'Add finance leads to the workspace with no extra seat cost.' },
      { title: 'Review the numbers', body: 'Open analytics for conversion, time in stage and sources.' },
      { title: 'Approve offers', body: 'Check offer terms before they go out to the candidate.' },
    ],
    related: ['product/analytics', 'product/ats', 'use-cases/operations'],
    faq: [
      { q: 'Does it track cost per hire?', a: 'Zliptal shows pipeline and source analytics. Cost figures such as ad spend are not entered into it today.' },
      { q: 'Do finance users need paid seats?', a: 'No. Every plan includes unlimited team members.' },
      { q: 'Can I see offer details?', a: 'Yes. Each offer records the compensation terms and status.' },
    ],
  },
  {
    group: 'use-cases',
    slug: 'operations',
    name: 'Operations',
    icon: Settings2,
    pill: 'Operations',
    title: 'Run hiring like a process, not a scramble',
    lead: 'Operations teams keep hiring organised across roles and locations. Zliptal gives you one pipeline, bulk import and webhooks that connect to the tools you already run.',
    metaTitle: 'Hiring for operations teams',
    metaDescription:
      'Keep hiring organised across roles and locations with one pipeline, CSV import, unlimited team members and outbound webhooks to your own tools.',
    highlightsTitle: 'A repeatable hiring process',
    highlights: [
      { title: 'One pipeline for every role', body: 'Keep jobs, candidates and stages in one place instead of many.' },
      { title: 'CSV import', body: 'Bring in existing candidates and jobs in bulk.' },
      { title: 'Outbound webhooks', body: 'Send events to your own endpoint to keep other systems in sync (Pro and Max).' },
      { title: 'Candidate email', body: 'Work with candidate email without leaving the record.' },
      { title: 'Roles and access', body: 'Access is role-based, so people see what they should.' },
      { title: 'Offers and hand-off', body: 'Send an offer and see its status, so the next team knows when someone is joining.' },
    ],
    stepsTitle: 'Getting set up',
    steps: [
      { title: 'Import what you have', body: 'Upload a CSV of candidates and jobs.' },
      { title: 'Set your stages', body: 'Create the stages every hiring manager will use.' },
      { title: 'Connect your tools', body: 'Point webhooks at your endpoint so events reach your own systems.' },
    ],
    related: ['product/ats', 'features/candidate-onboarding', 'use-cases/finance'],
    faq: [
      { q: 'Which plan includes webhooks?', a: 'Outbound webhooks are included on Pro and Max. Admins set them up under Settings, then Webhooks.' },
      { q: 'Can I import existing candidates?', a: 'Yes. Bulk import takes a CSV file.' },
      { q: 'Does it integrate with Slack or Zapier?', a: 'Not yet. See the integrations page for what is live and planned.' },
    ],
  },
  {
    group: 'use-cases',
    slug: 'talent-acquisition',
    name: 'Talent acquisition',
    icon: Users,
    pill: 'Talent acquisition',
    title: 'Everything a recruiter needs, in one workspace',
    lead: 'Source, screen, interview and offer without switching tools. Zliptal gives talent teams a pipeline, a job board, sourcing, referrals and analytics together.',
    metaTitle: 'Talent acquisition platform for recruiters',
    metaDescription:
      'One workspace for recruiters: job board, applicant tracking, AI screening, talent sourcing, referrals and analytics, with unlimited jobs and team members.',
    highlightsTitle: 'The whole funnel, together',
    highlights: [
      { title: 'Job board and careers page', body: 'Publish roles and give candidates a branded place to apply.' },
      { title: 'AI-scored pipeline', body: 'Start every review with the best-matched applicants.' },
      { title: 'Outbound sourcing', body: 'Find candidates who have not applied and reach out from the same screen.' },
      { title: 'Referral links', body: 'Turn your company’s network into a hiring channel.' },
      { title: 'Analytics', body: 'Show hiring managers where the funnel is working and where it is stuck.' },
      { title: 'Hiring manager access', body: 'Invite every hiring manager at no extra cost.' },
    ],
    stepsTitle: 'A recruiter’s week in Zliptal',
    steps: [
      { title: 'Attract', body: 'Post jobs, share referral links and source outbound candidates.' },
      { title: 'Evaluate', body: 'Review scored applicants, run interviews and gather feedback.' },
      { title: 'Close and learn', body: 'Send offers, then use analytics to improve the next search.' },
    ],
    related: ['product/ats', 'product/talent-sourcing', 'product/analytics'],
    faq: [
      { q: 'Can multiple recruiters work in one workspace?', a: 'Yes. Every plan includes unlimited team members.' },
      { q: 'Can hiring managers log in?', a: 'Yes. Invite them as team members so they can review candidates and leave feedback.' },
      { q: 'Can I replace several tools with this?', a: 'Zliptal covers the job board, tracking, sourcing, referrals and analytics. See integrations for what connects to it.' },
    ],
  },
];

const FEATURE_PAGES: PageContent[] = [
  {
    group: 'features',
    slug: 'video-application-forms',
    name: 'Video application forms',
    icon: Video,
    pill: 'Video application forms',
    title: 'Meet candidates before the first call',
    lead: 'Ask for a recorded video answer, a file upload or a link in your application form, and see the person behind the resume.',
    metaTitle: 'Video application forms',
    metaDescription:
      'Add recorded video answers, file uploads and links to your application forms, so you can see and hear candidates before you schedule a single call.',
    highlightsTitle: 'Better answers than a cover letter',
    highlights: [
      { title: 'Recorded video answers', body: 'Candidates record an answer to your question right in the form.' },
      { title: 'File uploads', body: 'Collect portfolios, case studies or work samples.' },
      { title: 'Links', body: 'Ask for a profile, repository or website link.' },
      { title: 'Your own questions', body: 'Build the form around what matters for each role.' },
      { title: 'Review in the pipeline', body: 'Watch answers on the candidate’s record, next to notes and the match score.' },
      { title: 'Fewer wasted calls', body: 'Screen people in minutes and keep calls for those who fit.' },
    ],
    stepsTitle: 'How it works',
    steps: [
      { title: 'Add a question', body: 'Choose a video, file or link question when you build your job’s form.' },
      { title: 'Candidates answer', body: 'They record or upload as part of their application.' },
      { title: 'You review', body: 'Open the candidate and watch the answer in your pipeline.' },
    ],
    related: ['product/job-board', 'use-cases/sales', 'use-cases/product-management'],
    faq: [
      { q: 'Do candidates need to install anything?', a: 'No. They record the answer in the application form.' },
      { q: 'Can I ask for files instead?', a: 'Yes. Forms support file uploads and links as well as video.' },
      { q: 'Is video available on every plan?', a: 'Video application forms are part of the product. See the pricing page for plan details.' },
    ],
  },
  {
    group: 'features',
    slug: 'careers-website',
    name: 'Careers website',
    icon: Globe,
    pill: 'Careers website',
    title: 'A careers page that looks like your company',
    lead: 'Set your brand color and headline, and every open role appears on a careers page that is live without a developer.',
    metaTitle: 'Careers website builder',
    metaDescription:
      'Launch a branded careers page with your own headline and color. Every open role is listed and applications flow straight into your pipeline.',
    highlightsTitle: 'Your employer brand, set up in minutes',
    highlights: [
      { title: 'Your brand color', body: 'Match the page to your company.' },
      { title: 'Your own headline', body: 'Say what working with you is like.' },
      { title: 'Every open role', body: 'Roles you publish appear on the page automatically.' },
      { title: 'No developer needed', body: 'Edit it from your dashboard and publish.' },
      { title: 'Straight into the ATS', body: 'Applicants arrive in your pipeline, scored and ready.' },
      { title: 'Embed it on your site', body: 'Show your jobs on your own website too.' },
    ],
    stepsTitle: 'Go live in minutes',
    steps: [
      { title: 'Brand it', body: 'Pick your color and write a headline.' },
      { title: 'Publish roles', body: 'Open jobs show up on the page.' },
      { title: 'Share the link', body: 'Put it in your site, email signatures and job posts.' },
    ],
    related: ['product/job-board', 'product/ats', 'features/video-application-forms'],
    faq: [
      { q: 'Do I need my own domain?', a: 'Your careers page has its own address. You can also embed your job board on your own site.' },
      { q: 'Can I control which jobs show?', a: 'Yes. Roles you publish appear, and roles you close do not.' },
      { q: 'Is it mobile friendly?', a: 'Yes. The page is responsive across desktop, tablet and mobile.' },
    ],
  },
  {
    group: 'features',
    slug: 'candidate-onboarding',
    name: 'Candidate onboarding',
    icon: FileSignature,
    pill: 'Candidate onboarding',
    title: 'From a yes in the interview to a signed offer',
    lead: 'Draft an offer, send it to the candidate and see their answer, so the moment you decide on someone is the moment they get a clear next step.',
    metaTitle: 'Candidate offers and onboarding hand-off',
    metaDescription:
      'Create and send offers from the candidate record, see whether they accept, decline or let it expire, and keep your team informed through the hand-off.',
    highlightsTitle: 'Close the loop on every hire',
    highlights: [
      { title: 'Draft the offer', body: 'Set base salary, currency, equity, employment type and start date.' },
      { title: 'A note to the candidate', body: 'Add a personal message from the team.' },
      { title: 'A link to respond', body: 'The candidate opens their offer and accepts or declines.' },
      { title: 'Expiry dates', body: 'Set when the offer expires, so nothing sits open.' },
      { title: 'Clear status', body: 'See draft, sent, accepted, declined, expired or rescinded at a glance.' },
      { title: 'Interviews first', body: 'Schedule interviews and gather feedback before you make the call.' },
    ],
    stepsTitle: 'The path to a hire',
    steps: [
      { title: 'Decide', body: 'Review feedback and notes on the candidate.' },
      { title: 'Send the offer', body: 'Create a draft, review it and send it.' },
      { title: 'Hear back', body: 'See the answer on the candidate’s record.' },
    ],
    related: ['product/ats', 'use-cases/operations', 'use-cases/talent-acquisition'],
    faq: [
      { q: 'Can a candidate decline with a reason?', a: 'Yes. They can add an optional note when they decline.' },
      { q: 'Can I withdraw an offer?', a: 'Yes. Offers can be rescinded and the status shows it.' },
      { q: 'Does it include e-signature or onboarding paperwork?', a: 'Not today. Offers cover the terms and the candidate’s accept or decline. Paperwork is handled outside Zliptal.' },
    ],
  },
  {
    group: 'features',
    slug: 'sourcing-talent-and-outbound',
    name: 'Sourcing talent and outbound',
    icon: Radar,
    pill: 'Sourcing and outbound',
    title: 'Reach great candidates before they ever apply',
    lead: 'Search in plain English, save the best into lists and send outreach, all in one workflow that ends in your pipeline.',
    metaTitle: 'Sourcing talent and outbound outreach',
    metaDescription:
      'Search for candidates in plain English, build lists, run outreach campaigns and convert replies into candidates, all inside Zliptal.',
    plan: 'Max',
    highlightsTitle: 'A full outbound workflow',
    highlights: [
      { title: 'Plain English search', body: 'Describe the person and adjust the criteria it creates.' },
      { title: 'Match scores', body: 'See why each result fits.' },
      { title: 'Lists', body: 'Group people by role or search.' },
      { title: 'Outreach', body: 'Write and send messages to a list, with AI help drafting.' },
      { title: 'Campaign analytics', body: 'See how your outreach is doing.' },
      { title: 'Convert to candidates', body: 'Move interested people into your pipeline.' },
    ],
    stepsTitle: 'Outbound in three moves',
    steps: [
      { title: 'Search', body: 'Describe who you want and review the matches.' },
      { title: 'Reach out', body: 'Save them to a list and send your outreach.' },
      { title: 'Convert', body: 'Bring replies into the ATS and take it from there.' },
    ],
    related: ['product/talent-sourcing', 'product/ats', 'use-cases/software-engineering'],
    faq: [
      { q: 'Which plan includes this?', a: 'Sourcing is part of the Max plan, including Lifetime, and uses AI credits.' },
      { q: 'Can I export what I find?', a: 'Yes. Sourcing contacts export to CSV.' },
      { q: 'Does outreach send from my email?', a: 'See the integrations page for how email works with Zliptal today.' },
    ],
  },
];

export const ALL_PAGES: PageContent[] = [...PRODUCT_PAGES, ...USE_CASE_PAGES, ...FEATURE_PAGES];

export function pagesIn(group: PageGroup): PageContent[] {
  return ALL_PAGES.filter((p) => p.group === group);
}

export function getPage(group: PageGroup, slug: string): PageContent | undefined {
  return ALL_PAGES.find((p) => p.group === group && p.slug === slug);
}

export function pagePath(page: Pick<PageContent, 'group' | 'slug'>): string {
  return `${GROUP_META[page.group].basePath}/${page.slug}`;
}

/** Resolves a "group/slug" related key; throws on a typo so a bad key fails the build. */
export function relatedPage(key: string): PageContent {
  const [group, slug] = key.split('/') as [PageGroup, string];
  const page = getPage(group, slug);
  if (!page) throw new Error(`Unknown related page "${key}"`);
  return page;
}
