import type { HandlerContext } from '../api';
import { config } from '../config/env';

export const metaController = {
  /** Public bootstrap info for the web app (branding + feature flags). */
  get: async (_c: HandlerContext) => ({
    appName: config.appName,
    features: config.features,
    env: config.nodeEnv,
  }),
};
