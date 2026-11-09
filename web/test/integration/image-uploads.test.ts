import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { tokenFor, workspaceFor } from '../helpers/fixtures';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';

const app = createTestApp();
// 1x1 transparent PNG
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
let ws: Awaited<ReturnType<typeof workspaceFor>>;

beforeAll(async () => {
  await connectDatabase();
  await mongoose.connection.dropDatabase();
  ws = await workspaceFor(app, await tokenFor(app, 'images@test.com'), 'Images Co');
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('multipart image uploads (small files stay on the API)', () => {
  const url = () => `/api/v1/workspaces/${ws.workspaceId}/logo`;

  it('accepts a PNG logo and returns the workspace with its logo URL', async () => {
    const res = await ws.ws(request(app).post(url()).attach('logo', PNG, { filename: 'logo.png', contentType: 'image/png' }));
    expect(res.status).toBe(200);
    expect(res.body.data.logoUrl).toContain('logos/');
  });

  it('rejects a disallowed content type with 415', async () => {
    const res = await ws.ws(request(app).post(url()).attach('logo', Buffer.from('GIF89a'), { filename: 'logo.gif', contentType: 'image/gif' }));
    expect(res.status).toBe(415);
  });

  it('rejects content that is not really an image (magic bytes)', async () => {
    const res = await ws.ws(request(app).post(url()).attach('logo', Buffer.from('not an image'), { filename: 'logo.png', contentType: 'image/png' }));
    expect(res.status).toBe(415);
  });

  it('rejects a logo over 1MB with 413', async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(1024 * 1024 + 10)]);
    const res = await ws.ws(request(app).post(url()).attach('logo', big, { filename: 'big.png', contentType: 'image/png' }));
    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('answers 400 when the file part is missing', async () => {
    const res = await ws.ws(request(app).post(url()).field('x', 'y'));
    expect(res.status).toBe(400);
  });

  it('accepts a cover image and an avatar for the careers page', async () => {
    // The careers page document is created when the editor first loads it.
    expect((await ws.ws(request(app).get('/api/v1/careers'))).status).toBe(200);
    const cover = await ws.ws(request(app).post('/api/v1/careers/cover-image').attach('coverImage', PNG, { filename: 'c.png', contentType: 'image/png' }));
    expect(cover.status).toBe(200);
    const avatar = await ws.ws(request(app).post('/api/v1/careers/avatar').attach('avatar', PNG, { filename: 'a.png', contentType: 'image/png' }));
    expect(avatar.status).toBe(200);
  });
});
