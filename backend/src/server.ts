import { createApp } from './app';
import { connectDatabase, registerShutdown } from '../../web/server/config/db';
import { config } from '../../web/server/config/env';
import { registerEventSubscribers } from '../../web/server/events/subscribers';
import { logger } from '../../web/server/utils/logger';

async function main() {
  await connectDatabase();
  registerEventSubscribers();
  const app = createApp();
  const server = app.listen(config.port, () => {
    logger.info({ port: config.port, env: config.nodeEnv }, `${config.appName} API listening`);
  });
  registerShutdown(server);
}

main().catch((err) => {
  logger.error({ err }, 'API failed to start');
  process.exit(1);
});
