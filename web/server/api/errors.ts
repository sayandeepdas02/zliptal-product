import { ZodError } from 'zod';
import mongoose from 'mongoose';
import * as Sentry from '@sentry/nextjs';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';
import { config } from '../config/env';

function isDuplicateKeyError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && (err as { code?: number }).code === 11000;
}

/** Maps any thrown value to the standard envelope (port of the Express error middleware). */
export function errorToResponse(
  err: unknown,
  meta: { requestId: string; method: string; path: string; userId?: string; workspaceId?: string },
): Response {
  let status = 500;
  let code = 'INTERNAL';
  let message = 'Something went wrong';
  let details: unknown;

  if (err instanceof AppError) {
    status = err.status;
    code = err.code;
    message = err.message;
    details = err.details;
  } else if (err instanceof ZodError) {
    status = 422;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 422;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({ path: e.path, message: e.message }));
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    code = 'BAD_REQUEST';
    message = 'Invalid identifier';
  } else if (isDuplicateKeyError(err)) {
    status = 409;
    code = 'CONFLICT';
    message = 'A record with these details already exists';
  }

  // Log full detail server-side; never expose stack traces to clients (spec §80).
  const logLevel = status >= 500 ? 'error' : 'warn';
  logger[logLevel](
    { reqId: meta.requestId, status, code, err: status >= 500 ? err : undefined },
    `${meta.method} ${meta.path} -> ${status} ${code}`,
  );
  if (status >= 500) {
    Sentry.withScope((scope) => {
      scope.setTag('requestId', meta.requestId);
      if (meta.workspaceId) scope.setTag('workspaceId', meta.workspaceId);
      if (meta.userId) scope.setUser({ id: meta.userId });
      Sentry.captureException(err);
    });
  }

  const body: Record<string, unknown> = { code, message };
  if (details !== undefined) body.details = details;
  if (!config.isProd && status >= 500 && err instanceof Error) body.stack = err.stack;

  return Response.json({ success: false, error: body }, { status });
}
