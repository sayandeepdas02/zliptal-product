import './_env';
import { connectDatabase, disconnectDatabase } from '../server/db/connect';
import '../server/models'; // register all models
import { consolidateAccounts } from '../server/migrations/consolidate-accounts';
import { logger } from '../server/utils/logger';

/**
 * One-off repair: merge each owner's duplicate billing accounts (legacy: one
 * account per workspace) into one, so all their workspaces share a single plan
 * and credit pool. See server/migrations/consolidate-accounts.ts for the rules.
 *
 * Dry run by default — prints what it would do and writes nothing:
 *   npm run consolidate:accounts
 * Then apply:
 *   npm run consolidate:accounts -- --apply
 *
 * Run it only after the release where new workspaces join the owner's account
 * is live, otherwise new duplicates appear behind it. Safe to re-run.
 */
async function main() {
  const dryRun = !process.argv.includes('--apply');
  await connectDatabase();

  const report = await consolidateAccounts({ dryRun });

  for (const g of report.groups) {
    if (g.skipped) {
      logger.warn({ owner: g.ownerUserId, accounts: g.accounts, reason: g.skipped }, 'SKIPPED — needs manual review');
    } else {
      logger.info(
        { owner: g.ownerUserId, survivor: g.survivorId, merged: g.mergedIds, workspaces: g.workspacesMoved, purchasedCredits: g.purchasedCreditsMoved },
        dryRun ? 'would merge' : 'merged',
      );
    }
  }
  logger.info(
    {
      dryRun,
      ownersWithDuplicates: report.ownersWithDuplicates,
      ownersMerged: report.ownersMerged,
      ownersSkipped: report.ownersSkipped,
      accountsMerged: report.accountsMerged,
      workspacesMoved: report.workspacesMoved,
      purchasedCreditsMoved: report.purchasedCreditsMoved,
    },
    dryRun ? 'DRY RUN complete — re-run with --apply to write' : 'Consolidation complete',
  );
  await disconnectDatabase();
}

main().catch((err) => {
  logger.error({ err }, 'Account consolidation failed');
  process.exit(1);
});
