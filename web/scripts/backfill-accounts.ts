import './_env';
import { connectDatabase, disconnectDatabase } from '../server/db/connect';
import '../server/models'; // register all models
import { WorkspaceModel } from '../server/models/workspace.model';
import { accountRepository } from '../server/repositories/account.repository';
import { logger } from '../server/utils/logger';

/**
 * Links every workspace that has no billing Account yet. A workspace joins its
 * creator's account when they already own one (billing is per account, shared by
 * all of an owner's workspaces); only a creator with no account gets a new one,
 * seeded from the workspace's legacy plan/billing. Same path as the runtime
 * self-heal (accountRepository.ensureForWorkspace). Idempotent — linked
 * workspaces are skipped.
 *
 * To merge accounts that were already created one-per-workspace, run
 * `npm run consolidate:accounts` instead.
 */
async function main() {
  await connectDatabase();

  const cursor = WorkspaceModel.find({ accountId: null }).select('_id').cursor();
  let linked = 0;
  for await (const ws of cursor) {
    // eslint-disable-next-line no-await-in-loop
    const account = await accountRepository.ensureForWorkspace(String(ws._id));
    if (account) linked++;
  }

  logger.info({ workspacesLinked: linked }, 'Backfilled accounts for unlinked workspaces');
  await disconnectDatabase();
}

main().catch((err) => {
  logger.error({ err }, 'Account backfill failed');
  process.exit(1);
});
