import type { HandlerContext } from '../api';
import { forbidden } from '../utils/errors';
import { created, noContent, sendRaw } from '../api';
import { config } from '../config/env';
import { sourcingService } from '../services/sourcing.service';
import { apiKeyService, parseMaxCredits } from '../services/api-key.service';
import { creditsFor } from '../../lib/shared';
import type {
  SourcingSearchInput,
  SourcingParseInput,
  UpdateSearchCriteriaInput,
  ExportContactsInput,
  SourcingContactListQuery,
  ConvertContactInput,
  CreateListInput,
  UpdateListInput,
  AddToListInput,
  CreateCampaignInput,
  UpdateCampaignInput,
  SendCampaignInput,
  TestCampaignInput,
  DraftCampaignInput,
} from '../../lib/shared';

/** Optional spend controls an agent sends as headers: `X-Max-Credits` (refuse above this) and `Idempotency-Key`. */
const maxCreditsOf = (c: HandlerContext) => parseMaxCredits(c.req.headers.get('x-max-credits'));
const idempotencyKeyOf = (c: HandlerContext) => c.req.headers.get('idempotency-key')?.slice(0, 120) || null;

export const sourcingController = {
  /** Free: prompt → editable criteria (no PDL spend). */
  parse: async (c: HandlerContext) => {
    const { prompt } = c.body as SourcingParseInput;
    const criteria = await sourcingService.parse(prompt);
    return ({ criteria });
  },

  /** Run a search (spends credits). Accepts a prompt and optional edited criteria. */
  search: async (c: HandlerContext) => {
    const body = c.body as SourcingSearchInput;
    apiKeyService.assertCanSpend(c.auth, sourcingService.worstCaseCredits(body.size), maxCreditsOf(c));
    const result = await sourcingService.search(c.auth.workspaceId!, c.auth.user.id, body, { idempotencyKey: idempotencyKeyOf(c) });
    await apiKeyService.recordSpend(c.auth, result.creditsCharged ?? 0);
    return (result);
  },

  loadMore: async (c: HandlerContext) => {
    apiKeyService.assertCanSpend(c.auth, sourcingService.worstCaseCredits(), maxCreditsOf(c));
    const result = await sourcingService.loadMore(c.auth.workspaceId!, c.params.searchId, c.auth.user.id);
    await apiKeyService.recordSpend(c.auth, result.creditsCharged ?? 0);
    return (result);
  },

  updateCriteria: async (c: HandlerContext) => {
    const { criteria } = c.body as UpdateSearchCriteriaInput;
    apiKeyService.assertCanSpend(c.auth, sourcingService.worstCaseCredits(), maxCreditsOf(c));
    const result = await sourcingService.updateCriteria(c.auth.workspaceId!, c.params.searchId, criteria, c.auth.user.id);
    await apiKeyService.recordSpend(c.auth, result.creditsCharged ?? 0);
    return (result);
  },

  listSearches: async (c: HandlerContext) => {
    const searches = await sourcingService.listSearches(c.auth.workspaceId!);
    return (searches);
  },

  getSearch: async (c: HandlerContext) => {
    const result = await sourcingService.getSearch(c.auth.workspaceId!, c.params.searchId);
    return (result);
  },

  getContact: async (c: HandlerContext) => {
    const contact = await sourcingService.getContact(c.auth.workspaceId!, c.params.contactId);
    return (contact);
  },

  /** Paid PDL enrichment (PROFILE_ENRICH credits, refunded on no-match). */
  enrichContact: async (c: HandlerContext) => {
    const worst = creditsFor('PROFILE_ENRICH', 1);
    apiKeyService.assertCanSpend(c.auth, worst, maxCreditsOf(c));
    const result = await sourcingService.enrichContact(c.auth.workspaceId!, c.params.contactId, c.auth.user.id);
    // Charged at most once per contact and refunded on no match, so this is an upper bound for the daily total.
    await apiKeyService.recordSpend(c.auth, worst);
    return result;
  },

  /** Estimated market compensation band (Levels.fyi) — free once unlocked; null band = no coverage, not an error. */
  getCompensation: async (c: HandlerContext) => {
    return (await sourcingService.getCompensationBand(c.auth.workspaceId!, c.params.contactId));
  },

  /** First view of a contact's band — spends COMPENSATION_LOOKUP credits (refunded when there's no coverage). */
  unlockCompensation: async (c: HandlerContext) => {
    const worst = creditsFor('COMPENSATION_LOOKUP', 1);
    apiKeyService.assertCanSpend(c.auth, worst, maxCreditsOf(c));
    const result = await sourcingService.getCompensationBand(c.auth.workspaceId!, c.params.contactId, { unlock: true, userId: c.auth.user.id });
    await apiKeyService.recordSpend(c.auth, worst);
    return result;
  },

  exportContacts: async (c: HandlerContext) => {
    const { contactIds } = c.body as ExportContactsInput;
    const csv = await sourcingService.exportContactsCsv(c.auth.workspaceId!, contactIds);
    return sendRaw(200, csv, {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="sourced-contacts.csv"',
    });
  },

  // ---- Contacts + convert -------------------------------------------------

  listContacts: async (c: HandlerContext) => {
    const result = await sourcingService.listContacts(
      c.auth.workspaceId!,
      c.query as unknown as SourcingContactListQuery,
    );
    return (result);
  },

  convertContact: async (c: HandlerContext) => {
    const { jobId } = c.body as ConvertContactInput;
    const contact = await sourcingService.convertContact(c.auth.workspaceId!, c.params.contactId, jobId);
    return (contact);
  },

  // ---- Lists --------------------------------------------------------------

  listLists: async (c: HandlerContext) => {
    return (await sourcingService.listLists(c.auth.workspaceId!));
  },

  getList: async (c: HandlerContext) => {
    return (await sourcingService.getList(c.auth.workspaceId!, c.params.listId));
  },

  createList: async (c: HandlerContext) => {
    const list = await sourcingService.createList(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.body as CreateListInput,
    );
    return created(list);
  },

  updateList: async (c: HandlerContext) => {
    const list = await sourcingService.updateList(
      c.auth.workspaceId!,
      c.params.listId,
      c.body as UpdateListInput,
    );
    return (list);
  },

  deleteList: async (c: HandlerContext) => {
    await sourcingService.deleteList(c.auth.workspaceId!, c.params.listId);
    return noContent();
  },

  listMembers: async (c: HandlerContext) => {
    return (await sourcingService.listMembers(c.auth.workspaceId!, c.params.listId));
  },

  addToList: async (c: HandlerContext) => {
    const { contactIds } = c.body as AddToListInput;
    return (await sourcingService.addToList(c.auth.workspaceId!, c.params.listId, contactIds));
  },

  removeFromList: async (c: HandlerContext) => {
    return (await sourcingService.removeFromList(c.auth.workspaceId!, c.params.listId, c.params.contactId));
  },

  // ---- Campaigns ----------------------------------------------------------

  listCampaigns: async (c: HandlerContext) => {
    return (await sourcingService.listCampaigns(c.auth.workspaceId!));
  },

  getCampaign: async (c: HandlerContext) => {
    return (await sourcingService.getCampaign(c.auth.workspaceId!, c.params.campaignId));
  },

  createCampaign: async (c: HandlerContext) => {
    const campaign = await sourcingService.createCampaign(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.body as CreateCampaignInput,
    );
    return created(campaign);
  },

  updateCampaign: async (c: HandlerContext) => {
    const campaign = await sourcingService.updateCampaign(
      c.auth.workspaceId!,
      c.params.campaignId,
      c.body as UpdateCampaignInput,
    );
    return (campaign);
  },

  deleteCampaign: async (c: HandlerContext) => {
    await sourcingService.deleteCampaign(c.auth.workspaceId!, c.params.campaignId);
    return noContent();
  },

  listRecipients: async (c: HandlerContext) => {
    return (await sourcingService.listRecipients(c.auth.workspaceId!, c.params.campaignId));
  },

  draftEmail: async (c: HandlerContext) => {
    return (await sourcingService.draftEmail(c.auth.workspaceId!, c.body as DraftCampaignInput, c.auth.user.id));
  },

  testCampaign: async (c: HandlerContext) => {
    const { toEmail } = c.body as TestCampaignInput;
    await sourcingService.testCampaign(c.auth.workspaceId!, c.params.campaignId, toEmail);
    return ({ ok: true });
  },

  sendCampaign: async (c: HandlerContext) => {
    const { scheduledAt } = c.body as SendCampaignInput;
    const campaign = await sourcingService.sendCampaign(c.auth.workspaceId!, c.params.campaignId, scheduledAt, c.auth.user.id);
    return (campaign);
  },

  // ---- Public (no auth) ---------------------------------------------------

  /** 1x1 transparent GIF that records an open when loaded by the recipient's client. */
  trackOpen: async (c: HandlerContext) => {
    const token = c.params.token.replace(/\.gif$/i, '');
    await sourcingService.recordOpen(token);
    const gif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
    return sendRaw(200, new Uint8Array(gif), {
      'content-type': 'image/gif',
      'cache-control': 'no-store, no-cache, must-revalidate, private',
    });
  },

  /** Resend delivery-event webhook: delivered / opened / bounced / complained. */
  emailWebhook: async (c: HandlerContext) => {
    const expected = config.providers.messaging.inboundSecret;
    if (!expected || c.params.secret !== expected) {
      throw forbidden('Invalid webhook secret');
    }
    const type = String(c.body?.type ?? '');
    const providerMessageId = c.body?.data?.email_id as string | undefined;
    const map: Record<string, 'delivered' | 'opened' | 'bounced' | 'complained'> = {
      'email.delivered': 'delivered',
      'email.opened': 'opened',
      'email.bounced': 'bounced',
      'email.complained': 'complained',
    };
    const mapped = map[type];
    if (mapped) await sourcingService.applyEmailEvent({ type: mapped, providerMessageId });
    return sendRaw(200, JSON.stringify({ received: true }), { 'content-type': 'application/json' });
  },

  unsubscribe: async (c: HandlerContext) => {
    await sourcingService.unsubscribeByToken(c.params.token);
    return sendRaw(
      200,
      '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribed</title></head>' +
          '<body style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:480px;margin:80px auto;text-align:center;color:#1a1a1a">' +
          '<h1 style="font-size:20px">You\'re unsubscribed</h1>' +
          '<p style="color:#6b7280">You won\'t receive any further outreach emails from this sender. You can close this tab.</p>' +
          '</body></html>',
      { 'content-type': 'text/html; charset=utf-8' },
    );
  },
};
