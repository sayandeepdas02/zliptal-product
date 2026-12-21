import type { RouteHandler } from '../api/route';

/**
 * One call to an existing API route, made in-process with the caller's own credentials.
 *
 * The hosted MCP server never re-implements a rule. Every tool is "call this route as this key", so the
 * route's authentication, scope check, plan and credit guards, rate limits, validation and spend ceiling
 * all apply exactly as they do for a plain REST client, and the reviewed route allowlist stays the one place
 * that decides what a key can reach.
 */
export interface RouteCall {
  module: () => Promise<Record<string, unknown>>;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** Path under the origin, with ids already substituted, e.g. `/api/v1/sourcing/searches/abc/more`. */
  path: string;
  /** The same ids as route params (what Next would pass as `ctx.params`). */
  params?: Record<string, string>;
  body?: unknown;
  maxCredits?: number;
  idempotencyKey?: string;
  /** Return the body as text (CSV) instead of parsing the JSON envelope. */
  text?: boolean;
}

export interface RouteResult {
  status: number;
  ok: boolean;
  data?: any;
  error?: { code?: string; message?: string; details?: any };
  text?: string;
}

/** Headers carried over so the inner call is authenticated and rate limited as the same client. */
const FORWARD = ['authorization', 'x-forwarded-for', 'x-real-ip', 'x-forwarded-proto', 'x-forwarded-host', 'user-agent'];

export async function callRoute(outer: Request, origin: string, call: RouteCall): Promise<RouteResult> {
  const mod = await call.module();
  const handler = mod[call.method] as RouteHandler | undefined;
  if (typeof handler !== 'function') return { status: 500, ok: false, error: { code: 'INTERNAL', message: `No ${call.method} handler for ${call.path}` } };

  const headers = new Headers();
  for (const name of FORWARD) {
    const v = outer.headers.get(name);
    if (v) headers.set(name, v);
  }
  if (call.body !== undefined) headers.set('content-type', 'application/json');
  if (call.maxCredits !== undefined) headers.set('x-max-credits', String(call.maxCredits));
  if (call.idempotencyKey) headers.set('idempotency-key', call.idempotencyKey);

  const req = new Request(new URL(call.path, origin), {
    method: call.method,
    headers,
    body: call.body === undefined ? undefined : JSON.stringify(call.body),
  });
  const res = await handler(req, { params: Promise.resolve(call.params ?? {}) });

  if (call.text && res.ok) return { status: res.status, ok: true, text: await res.text() };
  let json: any;
  try {
    json = await res.json();
  } catch {
    return { status: res.status, ok: false, error: { code: 'INTERNAL', message: `Unexpected response (HTTP ${res.status})` } };
  }
  if (res.ok && json?.success !== false) return { status: res.status, ok: true, data: json.data };
  return { status: res.status, ok: false, error: json?.error ?? {} };
}
