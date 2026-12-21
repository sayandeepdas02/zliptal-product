import { randomUUID } from 'node:crypto';
import type { HandlerContext } from '../api/context';
import { sendRaw } from '../api/context';
import { forbidden } from '../utils/errors';
import { handleMessage, MAX_BATCH, MAX_BODY_BYTES } from '../mcp/protocol';

const JSON_HEADERS = { 'content-type': 'application/json', 'cache-control': 'no-store' };
const rpcError = (status: number, code: number, message: string) =>
  sendRaw(status, JSON.stringify({ jsonrpc: '2.0', id: null, error: { code, message } }), JSON_HEADERS);

export const mcpController = {
  /** One JSON-RPC message or a batch. API keys only: browser sessions have the app itself. */
  handle: async (c: HandlerContext) => {
    if (!c.auth.apiKey) throw forbidden('The MCP endpoint is for API keys. Create one in Zliptal → Settings → Developers.');
    if (c.rawBody.length > MAX_BODY_BYTES) return rpcError(413, -32600, 'Request too large');

    let payload: unknown;
    try {
      payload = JSON.parse(c.rawBody);
    } catch {
      return rpcError(400, -32700, 'Parse error');
    }
    const messages = Array.isArray(payload) ? payload : [payload];
    if (messages.length === 0 || messages.length > MAX_BATCH) return rpcError(400, -32600, 'Invalid Request');

    const env = { req: c.req, origin: c.origin, newKey: () => randomUUID() };
    const replies = (await Promise.all(messages.map((m) => handleMessage(m as any, env)))).filter((r): r is object => r !== null);
    if (replies.length === 0) return sendRaw(202, null, { 'cache-control': 'no-store' });
    return sendRaw(200, JSON.stringify(Array.isArray(payload) ? replies : replies[0]), JSON_HEADERS);
  },

  /** No server-initiated stream and no sessions in this server. */
  notSupported: async () => sendRaw(405, JSON.stringify({ error: 'Use POST with a JSON-RPC message.' }), { ...JSON_HEADERS, allow: 'POST' }),
};
