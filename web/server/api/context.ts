import type { AuthContext } from '../types/auth-context';

/** A file received in a multipart request (the same shape multer's memory storage produced). */
export interface UploadedFile {
  fieldname: string;
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

/**
 * Everything a controller handler needs, already authenticated, authorised,
 * parsed and validated by the route kernel. Handlers never see a raw request
 * unless they need headers (`c.req`).
 */
export interface HandlerContext<Body = any, Query = any, Params = any> {
  req: Request;
  /** Set for every route except `auth: 'public'`. Workspace routes also have `workspaceId` and `role`. */
  auth: AuthContext;
  params: Params;
  query: Query;
  /** Parsed JSON body, or the text fields of a multipart body. `{}` when absent. */
  body: Body;
  /** Multipart files by field name (routes with an `upload` option only). */
  files: Record<string, UploadedFile[]>;
  /** Raw request body (routes with `raw: true`, e.g. signed webhooks). */
  rawBody: string;
  /** Externally reachable origin of this request, e.g. `https://zliptal.com`. */
  origin: string;
  /** Client IP (first `x-forwarded-for` hop). */
  ip: string;
  requestId: string;
}

/** An explicit HTTP result for handlers that need a non-200 status, headers or a redirect. */
export class HandlerResult {
  constructor(
    readonly status: number,
    readonly body: unknown,
    readonly headers: Record<string, string> = {},
    /** When true, `body` is sent as-is instead of wrapped in the success envelope. */
    readonly rawBody = false,
  ) {}
}

export type HandlerReturn = unknown | HandlerResult | Response;
export type Handler<B = any, Q = any, P = any> = (c: HandlerContext<B, Q, P>) => Promise<HandlerReturn> | HandlerReturn;

/** 201 with the success envelope. */
export const created = <T>(data: T) => new HandlerResult(201, data);
/** 204 with no body. */
export const noContent = () => new HandlerResult(204, undefined, {}, true);
/** Redirect (302 by default). */
export const redirect = (url: string, status: 301 | 302 | 303 | 307 | 308 = 302) =>
  new HandlerResult(status, undefined, { location: url }, true);
/** Send a body without the success envelope (pixels, files, plain text). */
export const sendRaw = (status: number, body: BodyInit | null, headers: Record<string, string> = {}) =>
  new Response(body, { status, headers });
