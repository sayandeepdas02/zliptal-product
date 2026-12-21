/**
 * Importing this module registers every Mongoose model (side-effect imports). It is imported by
 * db/connect.ts, so any code path that opens a connection has all schemas available for populate()
 * and for `npm run db:indexes`, even though a Next.js route bundle only contains the code it imports.
 * Add new models here.
 */
import './account-member.model';
import './account.model';
import './analytics-cache.model';
import './api-key.model';
import './application-answers.model';
import './application-form.model';
import './application.model';
import './audit-log.model';
import './billing-event.model';
import './bulk-import.model';
import './calendar-connection.model';
import './candidate.model';
import './careers-page.model';
import './compensation-band-cache.model';
import './credit-transaction.model';
import './device-authorization.model';
import './event.model';
import './gdpr-request.model';
import './interview-feedback.model';
import './interview.model';
import './job-queue.model';
import './job.model';
import './label.model';
import './message.model';
import './notification.model';
import './offer.model';
import './outreach-daily-usage.model';
import './rate-limit.model';
import './referral.model';
import './scorecard-template.model';
import './screening-result.model';
import './sourced-contact.model';
import './sourcing-campaign-recipient.model';
import './sourcing-campaign.model';
import './sourcing-list-member.model';
import './sourcing-list.model';
import './sourcing-search.model';
import './sourcing-suppression.model';
import './user.model';
import './webhook-delivery.model';
import './webhook-endpoint.model';
import './workspace-invite.model';
import './workspace-member.model';
import './workspace.model';

export { JobQueueModel } from './job-queue.model';
