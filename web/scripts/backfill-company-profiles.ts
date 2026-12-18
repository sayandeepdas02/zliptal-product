import './_env';
import { connectDatabase, disconnectDatabase } from '../server/db/connect';
import '../server/models'; // register all models
import { WorkspaceModel } from '../server/models/workspace.model';
import { accountRepository } from '../server/repositories/account.repository';
import { companyService } from '../server/services/company.service';
import { logger } from '../server/utils/logger';

/**
 * Brings every existing account onto the account-level model right now, instead of lazily on first
 * access (the app does both, so running this is optional and always safe to repeat):
 *  1. every workspace resolves its account, which folds never-used duplicate accounts into their
 *     owner's paying one (the "second workspace is locked" fix);
 *  2. every account adopts its public company profile (name, logo, careers URL) from what it shows today.
 *
 *   npm run backfill:company-profiles
 */
async function main() {
  await connectDatabase();
  const workspaces = await WorkspaceModel.find().select('_id accountId').lean();
  let healed = 0;
  let adopted = 0;
  let failed = 0;
  for (const w of workspaces) {
    try {
      const before = String(w.accountId ?? '');
      const account = await accountRepository.ensureForWorkspace(String(w._id));
      if (account && String(account._id) !== before) healed++;
      await companyService.forWorkspace(String(w._id)); // adopts the company profile on first read
      adopted++;
    } catch (err) {
      failed++;
      logger.error({ workspaceId: String(w._id), err }, 'backfill failed for workspace');
    }
  }
  logger.info({ workspaces: workspaces.length, relinkedToOwnerAccount: healed, companyProfilesReady: adopted, failed }, 'Company profile backfill complete');
  await disconnectDatabase();
}

main().catch((err) => {
  logger.error({ err }, 'backfill failed');
  process.exit(1);
});
