import pino from 'pino';
import { config } from '../config/env';

/**
 * Structured logger: JSON lines on stdout (Workers observability collects them), silent in tests.
 * No `pino-pretty` transport: it spawns a worker thread, which does not survive Next.js bundling.
 * Pipe through `npx pino-pretty` locally if you want readable output.
 * Never log secrets, tokens, or full candidate PII / resume content (spec §64).
 */
export const logger = pino({
  level: config.isTest ? 'silent' : config.isProd ? 'info' : 'debug',
  base: { service: 'zliptal' },
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'password',
      '*.password',
      'apiKey',
      '*.apiKey',
      'resumeText',
      '*.resumeText',
    ],
    remove: true,
  },
});

export type Logger = typeof logger;
