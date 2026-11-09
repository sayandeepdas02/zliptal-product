/// <reference types="vite/client" />
import http from 'node:http';
import { Readable } from 'node:stream';

/**
 * Test server for the Next.js route handlers. It globs every `app/**\/route.ts`, builds a route table
 * from the Next path syntax (`[id]`, `[...slug]`), and dispatches Node requests to the handlers as Web
 * `Request`s. The result is a plain request listener, so supertest works exactly as it did against Express:
 * `request(createTestApp()).get('/api/v1/...')`.
 */
type RouteModule = Record<string, (req: Request, ctx: { params: Promise<Record<string, string | string[]>> }) => Promise<Response>>;
const modules = import.meta.glob('../../app/**/route.ts', { eager: true }) as Record<string, RouteModule>;

interface Entry {
  segments: string[];
  mod: RouteModule;
  score: number;
}

function buildTable(): Entry[] {
  const entries: Entry[] = [];
  for (const [file, mod] of Object.entries(modules)) {
    const rel = file.replace('../../app/', '').replace(/\/route\.ts$/, '');
    if (!rel.startsWith('api/') && !rel.startsWith('files/')) continue;
    const segments = rel.split('/');
    // Static segments beat dynamic ones, dynamic beat catch-all (Next's precedence).
    const score = segments.reduce((n, s) => n + (s.startsWith('[...') ? 0 : s.startsWith('[') ? 1 : 3), 0);
    entries.push({ segments, mod, score });
  }
  return entries.sort((a, b) => b.score - a.score);
}

const table = buildTable();

function match(path: string[]): { entry: Entry; params: Record<string, string | string[]> } | null {
  for (const entry of table) {
    const params: Record<string, string | string[]> = {};
    let ok = true;
    for (let i = 0; i < entry.segments.length; i++) {
      const seg = entry.segments[i];
      if (seg.startsWith('[...')) {
        params[seg.slice(4, -1)] = path.slice(i).map(decodeURIComponent);
        if (path.length <= i) ok = false;
        break;
      }
      if (i >= path.length) { ok = false; break; }
      if (seg.startsWith('[')) params[seg.slice(1, -1)] = decodeURIComponent(path[i]);
      else if (seg !== path[i]) { ok = false; break; }
      if (i === entry.segments.length - 1 && path.length > entry.segments.length) ok = false;
    }
    if (ok) return { entry, params };
  }
  return null;
}

export function createTestApp(): http.RequestListener {
  return async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
      const found = match(url.pathname.split('/').filter(Boolean));
      const send = (status: number, body: unknown) => {
        res.statusCode = status;
        res.setHeader('content-type', 'application/json');
        res.end(JSON.stringify(body));
      };
      if (!found) return send(404, { success: false, error: { code: 'NOT_FOUND', message: 'Route not found' } });
      const handler = found.entry.mod[req.method ?? 'GET'];
      if (!handler) return send(405, { success: false, error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });

      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
      const hasBody = !['GET', 'HEAD'].includes(req.method ?? 'GET');
      const request = new Request(url, {
        method: req.method,
        headers,
        body: hasBody ? (Readable.toWeb(req) as unknown as ReadableStream) : undefined,
        // @ts-expect-error Node's fetch needs `duplex` for streamed bodies
        duplex: hasBody ? 'half' : undefined,
      });
      const response = await handler(request, { params: Promise.resolve(found.params) });
      res.statusCode = response.status;
      response.headers.forEach((value, key) => res.setHeader(key, value));
      // A guard may reject before the handler reads the body; drain it so the client's write never stalls.
      if (!req.readableEnded) req.resume();
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ success: false, error: { code: 'INTERNAL', message: String((err as Error)?.message ?? err) } }));
    }
  };
}

const rawRoutes = import.meta.glob('../../app/**/route.ts', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

/** Every route file under app/api and app/files with its source text (for the parity test). */
export function listRouteFiles(): { pattern: string; source: string; methods: string[] }[] {
  return Object.entries(rawRoutes)
    .map(([file, source]) => {
      const rel = file.replace('../../app/', '').replace(/\/route\.ts$/, '');
      return {
        pattern: '/' + rel.split('/').map((s) => (s.startsWith('[') ? ':' + s.replace(/[\[\].]/g, '') : s)).join('/'),
        source,
        methods: [...source.matchAll(/export const (GET|POST|PUT|PATCH|DELETE|OPTIONS)\b/g)].map((m) => m[1]),
      };
    })
    .filter((r) => r.pattern.startsWith('/api/') || r.pattern.startsWith('/files/'));
}
