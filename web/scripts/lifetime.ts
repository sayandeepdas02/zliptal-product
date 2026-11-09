import './_env';
import { connectDatabase, disconnectDatabase } from '../server/db/connect';
import '../server/models'; // register all models
import { WorkspaceModel } from '../server/models/workspace.model';
import { accountRepository } from '../server/repositories/account.repository';
import { workspaceRepository } from '../server/repositories/workspace.repository';
import { credits as creditsRepo } from '../server/repositories/credits.repository';
import { billingService, isLifetime } from '../server/services/billing.service';
import { creditsService } from '../server/services/credits.service';
import { LIFETIME_OFFER } from '../lib/shared';
import { logger } from '../server/utils/logger';

/**
 * Admin script: grant or revoke the one-time Lifetime plan for a workspace's account.
 *
 *   --grant   Same path as a real purchase (a synthetic `payment.succeeded` event through
 *             billingService.applyWebhookEvent): MAX + active forever, 10,000 credits,
 *             no monthly allowance. Use for comps and testing. Idempotent per account.
 *   --revoke  Undo a Lifetime purchase (e.g. a chargeback): back to FREE, Lifetime cleared,
 *             up to 10,000 purchased credits removed (never below zero).
 *
 * Usage (against the target environment's DB via MONGODB_URI):
 *   npm run lifetime -- --workspace acme --grant
 *   npm run lifetime -- --workspace acme --revoke
 */
function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const slug = arg('workspace');
  const grant = process.argv.includes('--grant');
  const revoke = process.argv.includes('--revoke');
  if (!slug || grant === revoke) throw new Error('Usage: --workspace <slug> (--grant | --revoke)');

  await connectDatabase();
  const ws = await WorkspaceModel.findOne({ slug: slug.toLowerCase() });
  if (!ws) throw new Error(`No workspace with slug "${slug}"`);
  const account = await accountRepository.ensureForWorkspace(String(ws._id));
  if (!account) throw new Error('No billing account for this workspace');
  const accountId = String(account._id);

  if (grant) {
    if (isLifetime(account)) {
      logger.info({ accountId }, 'already Lifetime, nothing to do');
    } else {
      await billingService.applyWebhookEvent({
        id: `comp-lifetime-${accountId}`,
        type: 'payment.succeeded',
        accountId,
        plan: null,
        billingCycle: null,
        customerId: account.billing?.customerId ?? `comp_${String(ws._id)}`,
        subscriptionId: null,
        status: null,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        creditPack: null,
        lifetime: { paymentId: null },
        raw: { comp: true },
      });
      logger.info({ accountId }, `done — "${ws.name}" now owns Lifetime`);
    }
  } else {
    if (!isLifetime(account)) throw new Error('This account does not own Lifetime');
    await accountRepository.revokeLifetime(accountId);
    await workspaceRepository.setPlanForAccount(accountId, 'FREE', { lifetime: false });
    await creditsRepo.removePurchased(accountId, LIFETIME_OFFER.credits);
    await creditsService.grantPlanAllowance(accountId, 'FREE', null, `revoke-lifetime-${accountId}-${Date.now()}`);
    logger.info({ accountId }, `done — Lifetime revoked for "${ws.name}"`);
  }
  await disconnectDatabase();
}

main().catch((err) => {
  logger.error({ err: err instanceof Error ? err.message : err }, 'lifetime script failed');
  process.exit(1);
});
