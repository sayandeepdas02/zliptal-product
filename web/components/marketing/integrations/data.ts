import { Calendar, FileDown, FileUp, Globe, Linkedin, Mail, Search, Webhook, Slack, Users, ShieldCheck, Workflow, Network, type LucideIcon } from 'lucide-react';

export type IntegrationStatus = 'available' | 'planned';
export type IntegrationCategory = 'Calendar' | 'Email' | 'Careers' | 'Developer' | 'Sourcing' | 'Data' | 'Job boards' | 'Collaboration' | 'Automation' | 'HR and compliance';

export interface Integration {
  slug: string;
  name: string;
  category: IntegrationCategory;
  status: IntegrationStatus;
  line: string;
  /** Plan that unlocks it; omitted when every plan has it. */
  plan?: 'Pro' | 'Max';
  icon: LucideIcon;
}

/**
 * The single source of truth for the Integrations page. Only list something as `available` when it
 * ships in the product today; everything else is `planned` and shown as such, with no dates.
 */
export const INTEGRATIONS: Integration[] = [
  { slug: 'email', name: 'Candidate email', category: 'Email', status: 'available', icon: Mail, line: 'Email candidates from Zliptal and keep their replies in the same thread.' },
  { slug: 'careers-embed', name: 'Careers page embed', category: 'Careers', status: 'available', icon: Globe, line: 'Drop your job board into your own site with a single iframe.' },
  { slug: 'webhooks', name: 'Outbound webhooks', category: 'Developer', status: 'available', plan: 'Pro', icon: Webhook, line: 'Send job, application, candidate and offer events to your own endpoint, signed so you can verify them. Set up under Settings, then Webhooks.' },
  { slug: 'people-sourcing', name: 'People sourcing', category: 'Sourcing', status: 'available', plan: 'Max', icon: Search, line: 'Find people who haven’t applied yet and add them to outreach lists.' },
  { slug: 'sourcing-export', name: 'CSV export of contacts', category: 'Sourcing', status: 'available', plan: 'Max', icon: FileDown, line: 'Export your sourcing contacts to a CSV to use in other tools.' },
  { slug: 'bulk-import', name: 'Bulk import', category: 'Data', status: 'available', plan: 'Pro', icon: FileUp, line: 'Import candidates into a job, or draft jobs, from a CSV file. Match your columns and review the rows before anything is added.' },
  { slug: 'linkedin', name: 'LinkedIn post tracking', category: 'Job boards', status: 'available', icon: Linkedin, line: 'Mark a job as posted to LinkedIn so your team knows where it’s live. This is manual, not automatic posting.' },
  { slug: 'google-calendar', name: 'Google Calendar', category: 'Calendar', status: 'planned', icon: Calendar, line: 'You can already connect your Google account. Automatic calendar events and Meet links for interviews are still to come.' },
  { slug: 'outlook', name: 'Outlook calendar', category: 'Calendar', status: 'planned', icon: Calendar, line: 'Availability and meeting links for Microsoft 365 teams.' },
  { slug: 'slack', name: 'Slack', category: 'Collaboration', status: 'planned', icon: Slack, line: 'Hiring alerts in the channels your team already uses.' },
  { slug: 'zapier', name: 'Zapier and Make', category: 'Automation', status: 'planned', icon: Workflow, line: 'Connect Zliptal to thousands of apps without code.' },
  { slug: 'job-board-distribution', name: 'Job board distribution', category: 'Job boards', status: 'planned', icon: Network, line: 'Post once and publish to external job boards.' },
  { slug: 'hris', name: 'HRIS and e-signature', category: 'HR and compliance', status: 'planned', icon: Users, line: 'Hand hired candidates to your HR system and sign offers electronically.' },
  { slug: 'background-checks', name: 'Background checks', category: 'HR and compliance', status: 'planned', icon: ShieldCheck, line: 'Order checks from inside a candidate’s profile.' },
];

export const EVENT_GROUPS: { group: string; events: string[] }[] = [
  { group: 'Jobs', events: ['job.created', 'job.published', 'job.closed'] },
  { group: 'Applications', events: ['application.started', 'application.created', 'application.updated'] },
  { group: 'Screening', events: ['resume.processing.completed', 'screening.completed'] },
  { group: 'Candidates', events: ['candidate.stage.changed', 'candidate.shortlisted', 'candidate.rejected', 'candidate.hired'] },
  { group: 'Offers', events: ['offer.created', 'offer.sent', 'offer.accepted', 'offer.declined'] },
  { group: 'Sourcing', events: ['sourcing.campaign.sent', 'sourcing.campaign.replied'] },
];

