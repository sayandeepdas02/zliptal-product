import { route } from '@/server/api';
import { config } from '@/server/config/env';

/** Liveness + database check (the kernel connects to MongoDB before the handler runs). Also served at /health. */
export const GET = route({ skipGeneralLimit: true }, () => ({ status: 'ok', app: config.appName, db: 'ok' }));
