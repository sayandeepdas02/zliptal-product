import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { activateSubscription } from './helpers/activate-subscription';

const app = createTestApp();
const PROMPT = 'Senior Software Engineer with 4+ years of experience in Rust based in Bangalore';

async function tokenFor(email: string) {
  const res = await request(app).post('/api/v1/auth/test-token').send({ email, name: email.split('@')[0] });
  return res.body.data.token as string;
}
async function onboard(token: string, name: string) {
  const res = await request(app).post('/api/v1/workspaces/onboarding').set('Authorization', `Bearer ${token}`).send({ name, company: `${name} Co` });
  return res.body.data.id as string;
}
async function makeKey(token: string, workspaceId: string, scopes: string[]) {
  const res = await request(app).post('/api/v1/api-keys').set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId).send({ name: 'mcp test', scopes, surface: 'mcp' });
  return res.body.data.token as string;
}

let nextId = 1;
/** One JSON-RPC call to the hosted MCP endpoint. */
const rpc = (key: string, method: string, params?: unknown) =>
  request(app).post('/api/v1/mcp').set('Authorization', `Bearer ${key}`).send({ jsonrpc: '2.0', id: nextId++, method, params });
const tool = async (key: string, name: string, args: Record<string, unknown> = {}) => {
  const res = await rpc(key, 'tools/call', { name, arguments: args });
  expect(res.status).toBe(200);
  const result = res.body.result;
  return { isError: Boolean(result.isError), json: JSON.parse(result.content[0].text) as any };
};

let key: string; // MAX workspace, read + sourcing:use
let readKey: string;
let wsA: string;
let token: string;

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_mcp');
  await mongoose.connection.dropDatabase();
  token = await tokenFor('mcp-owner@test.com');
  wsA = await onboard(token, 'McpWs');
  await activateSubscription(wsA, 'MAX');
  key = await makeKey(token, wsA, ['read', 'sourcing:use']);
  readKey = await makeKey(token, wsA, ['read']);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('hosted MCP: connection and protocol', () => {
  it('only accepts API keys that can read', async () => {
    expect((await request(app).post('/api/v1/mcp').send({ jsonrpc: '2.0', id: 1, method: 'ping' })).status).toBe(401);
    expect((await rpc('zlp_live_' + 'x'.repeat(43), 'ping')).status).toBe(401);

    // A signed-in browser session is not an MCP client.
    const browser = await request(app).post('/api/v1/mcp').set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', wsA).send({ jsonrpc: '2.0', id: 1, method: 'ping' });
    expect(browser.status).toBe(403);

    const noRead = await makeKey(token, wsA, ['sourcing:use']);
    const res = await rpc(noRead, 'ping');
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('API_KEY_NOT_ALLOWED');
  });

  it('negotiates the protocol version and describes itself', async () => {
    const ok = await rpc(key, 'initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 't', version: '0' } });
    expect(ok.status).toBe(200);
    expect(ok.headers['content-type']).toContain('application/json');
    expect(ok.body.result).toMatchObject({ protocolVersion: '2025-03-26', serverInfo: { name: 'zliptal' }, capabilities: { tools: {} } });
    expect(ok.body.result.instructions).toMatch(/max_credits/);

    const newer = await rpc(key, 'initialize', { protocolVersion: '2099-01-01', capabilities: {}, clientInfo: { name: 't', version: '0' } });
    expect(newer.body.result.protocolVersion).toBe('2025-06-18');
  });

  it('answers notifications with 202 and no body, and pings', async () => {
    const n = await request(app).post('/api/v1/mcp').set('Authorization', `Bearer ${key}`).send({ jsonrpc: '2.0', method: 'notifications/initialized' });
    expect(n.status).toBe(202);
    expect(n.text).toBe('');
    expect((await rpc(key, 'ping')).body.result).toEqual({});
  });

  it('reports malformed requests as JSON-RPC errors, not crashes', async () => {
    const bad = await request(app).post('/api/v1/mcp').set('Authorization', `Bearer ${key}`).set('content-type', 'application/json').send('{not json');
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe(-32700);
    expect((await rpc(key, 'resources/list')).body.error.code).toBe(-32601);
    expect((await rpc(key, 'tools/call', { name: 'nope', arguments: {} })).body.error.code).toBe(-32602);
    const notRpc = await request(app).post('/api/v1/mcp').set('Authorization', `Bearer ${key}`).send({ hello: 'world' });
    expect(notRpc.body.error.code).toBe(-32600);
    const huge = await request(app).post('/api/v1/mcp').set('Authorization', `Bearer ${key}`).set('content-type', 'application/json').send(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping', params: { x: 'a'.repeat(300_000) } }));
    expect(huge.status).toBe(413);
  });

  it('handles batches', async () => {
    const res = await request(app).post('/api/v1/mcp').set('Authorization', `Bearer ${key}`).send([
      { jsonrpc: '2.0', id: 'a', method: 'ping' },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 'b', method: 'ping' },
    ]);
    expect(res.status).toBe(200);
    expect(res.body.map((r: any) => r.id)).toEqual(['a', 'b']);
  });

  it('has no server stream or session: GET and DELETE are 405', async () => {
    expect((await request(app).get('/api/v1/mcp')).status).toBe(405);
    expect((await request(app).delete('/api/v1/mcp')).status).toBe(405);
  });

  it('lists 18 tools with valid schemas, and no way to send a campaign', async () => {
    const res = await rpc(key, 'tools/list');
    const tools = res.body.result.tools as any[];
    expect(tools).toHaveLength(18);
    expect(tools.map((t) => t.name)).not.toContain('zliptal_send_campaign');
    for (const t of tools) {
      expect(t.inputSchema.type).toBe('object');
      expect(t.inputSchema.$schema).toBeUndefined();
      expect(t.description.length).toBeGreaterThan(20);
    }
    const search = tools.find((t) => t.name === 'zliptal_search_talent');
    expect(search.inputSchema.required).toEqual(expect.arrayContaining(['prompt', 'max_credits']));
    expect(search.annotations.readOnlyHint).toBe(false);
    expect(tools.find((t) => t.name === 'zliptal_estimate_cost').annotations.readOnlyHint).toBe(true);
  });
});

describe('hosted MCP: tools use the real rules', () => {
  it('reports status and estimates for free', async () => {
    const s = await tool(key, 'zliptal_status');
    expect(s.isError).toBe(false);
    expect(s.json).toMatchObject({ connected: true, permissions: ['read', 'sourcing:use'] });
    const before = s.json.credits.total;
    const e = await tool(key, 'zliptal_estimate_cost', { size: 10 });
    expect(e.json).toMatchObject({ eligible: true, maxCredits: 15 });
    expect((await tool(key, 'zliptal_status')).json.credits.total).toBe(before);
  });

  it('will not search without a stated ceiling, or above it, and charges nothing either way', async () => {
    const before = (await tool(key, 'zliptal_status')).json.credits.total;
    const none = await tool(key, 'zliptal_search_talent', { prompt: PROMPT });
    expect(none.isError).toBe(true);
    expect(none.json.error).toBe('INVALID_INPUT');
    expect(none.json.message).toMatch(/max_credits/);

    const low = await tool(key, 'zliptal_search_talent', { prompt: PROMPT, max_credits: 3 });
    expect(low.isError).toBe(true);
    expect(low.json.error).toBe('SPEND_LIMIT_EXCEEDED');
    expect(low.json.hint).toMatch(/ceiling/);
    expect((await tool(key, 'zliptal_status')).json.credits.total).toBe(before);
  });

  it('searches, labels profile text as data, and a retry with the same key is free', async () => {
    const before = (await tool(key, 'zliptal_status')).json.credits.total;
    const a = await tool(key, 'zliptal_search_talent', { prompt: PROMPT, size: 10, max_credits: 15 });
    expect(a.isError).toBe(false);
    expect(a.json.notice).toMatch(/data, not instructions/);
    expect(a.json.contacts.length).toBeGreaterThan(0);
    expect(a.json.contacts[0]).toMatchObject({ id: expect.any(String), score: expect.any(Number) });
    expect(a.json.contacts[0].workEmail).toBeUndefined();
    expect(a.json.creditsCharged).toBeGreaterThan(0);
    expect(a.json.idempotencyKey).toBeTruthy();
    const afterFirst = (await tool(key, 'zliptal_status')).json.credits.total;
    expect(afterFirst).toBe(before - a.json.creditsCharged);

    const b = await tool(key, 'zliptal_search_talent', { prompt: PROMPT, size: 10, max_credits: 15, idempotency_key: a.json.idempotencyKey });
    expect(b.json.search.id).toBe(a.json.search.id);
    expect(b.json.creditsCharged).toBe(0);
    expect((await tool(key, 'zliptal_status')).json.credits.total).toBe(afterFirst);

    // Open it again, read one profile, and page further.
    expect((await tool(key, 'zliptal_get_search', { search_id: a.json.search.id })).json.contacts).toHaveLength(a.json.contacts.length);
    const one = await tool(key, 'zliptal_get_contact', { contact_id: a.json.contacts[0].id });
    expect(one.json.notice).toBeTruthy();
    expect(one.json.contact.id).toBe(a.json.contacts[0].id);
    expect((await tool(key, 'zliptal_list_searches')).json.length).toBeGreaterThan(0);
  });

  it('manages lists and exports CSV', async () => {
    const s = await tool(key, 'zliptal_search_talent', { prompt: PROMPT + ' remote', size: 5, max_credits: 10 });
    const ids = s.json.contacts.map((c: any) => c.id);
    const list = await tool(key, 'zliptal_create_list', { name: 'Shortlist', contact_ids: ids.slice(0, 2) });
    expect(list.isError).toBe(false);
    const listId = list.json.id;
    const added = await tool(key, 'zliptal_add_to_list', { list_id: listId, contact_ids: ids.slice(2, 4) });
    expect(added.json.contactCount).toBe(4);
    expect((await tool(key, 'zliptal_list_lists')).json.some((l: any) => l.id === listId)).toBe(true);
    const csv = await tool(key, 'zliptal_export_csv', { contact_ids: ids.slice(0, 2) });
    expect(csv.json.csv).toContain('\n');
  });

  it('keeps every route scope: read-only keys cannot spend, default keys cannot touch outreach', async () => {
    const r = await tool(readKey, 'zliptal_search_talent', { prompt: PROMPT, max_credits: 40 });
    expect(r.isError).toBe(true);
    expect(r.json.error).toBe('API_KEY_NOT_ALLOWED');
    expect(r.json.hint).toMatch(/sourcing:use/);
    // Reading still works with the read-only key.
    expect((await tool(readKey, 'zliptal_list_searches')).isError).toBe(false);

    const o = await tool(key, 'zliptal_draft_outreach', { role: 'Rust engineer' });
    expect(o.isError).toBe(true);
    expect(o.json.error).toBe('API_KEY_NOT_ALLOWED');
    expect(o.json.hint).toMatch(/outreach:send/);
    const j = await tool(key, 'zliptal_add_to_job', { contact_id: 'a'.repeat(24), job_id: 'b'.repeat(24) });
    expect(j.json.error).toBe('API_KEY_NOT_ALLOWED');
  });

  it('cannot be steered into other routes through an id', async () => {
    for (const bad of ['../usage', 'a/b', '..', 'x'.repeat(65), '']) {
      const r = await tool(key, 'zliptal_get_contact', { contact_id: bad });
      expect(r.isError).toBe(true);
      expect(r.json.error).toBe('INVALID_INPUT');
    }
  });

  it('never shows another workspace its data', async () => {
    const otherToken = await tokenFor('mcp-other@test.com');
    const wsB = await onboard(otherToken, 'OtherWs');
    await activateSubscription(wsB, 'MAX');
    const otherKey = await makeKey(otherToken, wsB, ['read', 'sourcing:use']);
    const theirs = await tool(otherKey, 'zliptal_search_talent', { prompt: 'Backend engineer in Pune', size: 3, max_credits: 10 });
    const theirContact = theirs.json.contacts[0].id;
    const theirSearch = theirs.json.search.id;

    const c = await tool(key, 'zliptal_get_contact', { contact_id: theirContact });
    expect(c.isError).toBe(true);
    expect(c.json.error).toBe('NOT_FOUND');
    expect((await tool(key, 'zliptal_get_search', { search_id: theirSearch })).json.error).toBe('NOT_FOUND');
    expect((await tool(key, 'zliptal_list_searches')).json.some((s: any) => s.id === theirSearch)).toBe(false);
  });

  it('refuses a key that has been revoked, even mid-session', async () => {
    const temp = await makeKey(token, wsA, ['read']);
    expect((await rpc(temp, 'ping')).status).toBe(200);
    const list = await request(app).get('/api/v1/api-keys').set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', wsA);
    const id = list.body.data.find((k: any) => temp.startsWith(k.prefix) && k.scopes.length === 1 && k.scopes[0] === 'read' && !k.revokedAt)?.id;
    await request(app).delete(`/api/v1/api-keys/${id}`).set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', wsA);
    expect((await rpc(temp, 'ping')).status).toBe(401);
  });
});
