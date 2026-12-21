import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import qs from 'qs';
import type { ZodType } from 'zod';
import type { ApiScope } from '../../lib/shared';
import { config } from '../config/env';
import { withDatabase } from '../db/connect';
import { ensureEventSubscribers } from '../events/bootstrap';
import { setEnqueueHook } from '../queue/job-queue';
import { runDrainPass } from '../queue/trigger';
import { consumeRateLimit } from '../ratelimit/mongo-limiter';
import type { AuthContext } from '../types/auth-context';
import { apiKeyNotAllowed, badRequest, forbidden, payloadTooLarge, validationError } from '../utils/errors';
import { runAfter } from '../utils/after';
import { logger } from '../utils/logger';
import { HandlerResult } from './context';
import type { Handler, HandlerContext } from './context';
import { errorToResponse } from './errors';
import { authenticateRequest, requireWorkspace, resolveWorkspace, runGuard } from './guards';
import type { Guard } from './guards';
import { parseMultipart } from './upload';
import type { UploadName } from './upload';

export { created, noContent, redirect, sendRaw } from './context';
export { role, feature, plan, limit } from './guards';

export interface RouteOptions<B = any, Q = any, P = any> {
  /** `public`: no token. `user`: a valid token. `workspace`: a token plus membership of the `X-Workspace-Id` workspace. */
  auth?: 'public' | 'user' | 'workspace';
  /** Extra guards, run in order after authentication (and workspace resolution). */
  guards?: Guard[];
  /** Multipart upload spec (small images / CSV). */
  upload?: UploadName;
  body?: ZodType<B, any, any>;
  query?: ZodType<Q, any, any>;
  params?: ZodType<P, any, any>;
  /** Read the raw body (signed webhooks); the request body itself is left unconsumed. */
  raw?: boolean;
  /** `public`: answer cross-origin GETs from any site (embeddable public endpoints). */
  cors?: 'public';
  /** Skip the global per-IP limiter (provider webhooks). */
  skipGeneralLimit?: boolean;
  /**
   * Opens the route to API keys (`zlp_live_…`) that hold this scope. Routes without it refuse every
   * API key with 403 `API_KEY_NOT_ALLOWED`; browser sessions are unaffected. Deny by default.
   */
  apiKey?: ApiScope;
}

type RouteCtx = { params: Promise<Record<string, string>> };
export type RouteHandler = (req: Request, ctx: RouteCtx) => Promise<Response>;

const MAX_JSON_BYTES = 1024 * 1024;

// ---- Drain scheduling -------------------------------------------------------
// A request that enqueues background work schedules ONE drain for itself (after the
// response is sent), so jobs start immediately. The store is per request.
interface RequestState {
  needsDrain: boolean;
  userId?: string;
  workspaceId?: string;
}
const requestState = new AsyncLocalStorage<RequestState>();
setEnqueueHook(() => {
  const s = requestState.getStore();
  if (s) s.needsDrain = true;
});

export function clientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return req.headers.get('x-real-ip') ?? '127.0.0.1';
}

export function requestOrigin(req: Request): string {
  const url = new URL(req.url);
  const proto = req.headers.get('x-forwarded-proto')?.split(',')[0].trim() ?? url.protocol.replace(':', '');
  const host = req.headers.get('x-forwarded-host')?.split(',')[0].trim() ?? req.headers.get('host') ?? url.host;
  return `${proto}://${host}`;
}

function corsHeaders(): Record<string, string> {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, HEAD, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '86400',
  };
}

/** `OPTIONS` handler for routes with `cors: 'public'`. */
export const corsPreflight: RouteHandler = async () => new Response(null, { status: 204, headers: corsHeaders() });

async function readBody(
  req: Request,
  opts: RouteOptions,
): Promise<{ body: any; rawBody: string; files: HandlerContext['files'] }> {
  if (opts.raw) {
    return { body: {}, rawBody: await req.clone().text(), files: {} };
  }
  if (req.method === 'GET' || req.method === 'HEAD') return { body: {}, rawBody: '', files: {} };

  if (opts.upload) {
    const { fields, files } = await parseMultipart(req, opts.upload);
    return { body: fields, rawBody: '', files };
  }

  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > MAX_JSON_BYTES) throw payloadTooLarge('Request body too large');
  const text = await req.text();
  if (!text) return { body: {}, rawBody: '', files: {} };
  if (text.length > MAX_JSON_BYTES) throw payloadTooLarge('Request body too large');

  const type = req.headers.get('content-type') ?? '';
  if (type.includes('application/json')) {
    try {
      return { body: JSON.parse(text), rawBody: '', files: {} };
    } catch {
      throw badRequest('Invalid JSON body');
    }
  }
  if (type.includes('application/x-www-form-urlencoded')) {
    return { body: qs.parse(text), rawBody: '', files: {} };
  }
  return { body: {}, rawBody: '', files: {} };
}

function parseWith<T>(schema: ZodType<T, any, any>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw validationError(
      'Validation failed',
      result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    );
  }
  return result.data;
}

function toResponse(out: unknown, headers: Record<string, string>): Response {
  if (out instanceof Response) {
    for (const [k, v] of Object.entries(headers)) if (!out.headers.has(k)) out.headers.set(k, v);
    return out;
  }
  if (out instanceof HandlerResult) {
    const h = { ...headers, ...out.headers };
    if (out.status === 204) return new Response(null, { status: 204, headers: h });
    if (out.rawBody) return new Response(out.body == null ? null : (out.body as BodyInit), { status: out.status, headers: h });
    return Response.json({ success: true, data: out.body }, { status: out.status, headers: h });
  }
  return Response.json({ success: true, data: out }, { status: 200, headers });
}

/**
 * The route kernel: one wrapper that replaces the Express middleware chain
 * (request id → rate limits → authenticate → workspace/role/plan guards → upload/body parsing →
 * validation → handler → envelope → error mapping). Route files contain no logic of their own.
 */
export function route<B = any, Q = any, P = any>(opts: RouteOptions<B, Q, P>, handler: Handler<B, Q, P>): RouteHandler {
  const authMode = opts.auth ?? 'public';

  return async (req, ctx) => {
    const started = Date.now();
    const url = new URL(req.url);
    const incoming = req.headers.get('x-request-id');
    const requestId = incoming && incoming.length <= 100 ? incoming : crypto.randomUUID();
    const state: RequestState = { needsDrain: false };
    const baseHeaders: Record<string, string> = { 'x-request-id': requestId, ...(opts.cors ? corsHeaders() : {}) };
    let response: Response;

    try {
      response = await requestState.run(state, () => withDatabase(async () => {
        ensureEventSubscribers();
        const ip = clientIp(req);

        if (!opts.skipGeneralLimit) await consumeRateLimit('general', ip);

        const params = (await ctx.params) ?? {};
        let auth = undefined as unknown as AuthContext;
        if (authMode !== 'public') {
          auth = await authenticateRequest(req);
          state.userId = auth.user.id;
          if (auth.apiKey) {
            // An API key is pinned to its workspace and limited to the scope the route declares.
            if (!opts.apiKey) throw apiKeyNotAllowed();
            if (!auth.apiKey.scopes.includes(opts.apiKey)) {
              throw apiKeyNotAllowed(`This API key needs the "${opts.apiKey}" scope for this request`, { requiredScope: opts.apiKey });
            }
            const asked = (req.headers.get('x-workspace-id') ?? '').trim();
            if (asked && asked !== auth.workspaceId) throw forbidden('This API key belongs to a different workspace');
            await consumeRateLimit('apiKey', auth.apiKey.id);
          }
          if (authMode === 'workspace') {
            if (!auth.apiKey) await resolveWorkspace(auth, req, params);
            requireWorkspace(auth);
            state.workspaceId = auth.workspaceId;
          }
        }

        for (const guard of opts.guards ?? []) {
          if (typeof guard === 'object' && 'limit' in guard) await consumeRateLimit(guard.limit, ip);
          else await runGuard(guard, auth, params);
        }

        const { body, rawBody, files } = await readBody(req, opts);
        const c: HandlerContext = {
          req,
          auth,
          params: opts.params ? parseWith(opts.params, params) : params,
          query: opts.query ? parseWith(opts.query, qs.parse(url.search.slice(1))) : qs.parse(url.search.slice(1)),
          body: opts.body ? parseWith(opts.body, body) : body,
          files,
          rawBody,
          origin: requestOrigin(req),
          ip,
          requestId,
        };
        return toResponse(await handler(c as HandlerContext<B, Q, P>), baseHeaders);
      }));
    } catch (err) {
      response = errorToResponse(err, {
        requestId,
        method: req.method,
        path: url.pathname,
        userId: state.userId,
        workspaceId: state.workspaceId,
      });
      for (const [k, v] of Object.entries(baseHeaders)) response.headers.set(k, v);
    }

    if (state.needsDrain && !config.isTest) {
      const origin = requestOrigin(req);
      runAfter(() => runDrainPass(origin));
    }

    logger.info({ reqId: requestId, method: req.method, path: url.pathname, status: response.status, ms: Date.now() - started }, 'request');
    return response;
  };
}
