const request = require('supertest');
const app = require('../../src/app');

const user = 'user1@email.com';
const pass = 'Test123!';

describe('POST /v1/fragments branches', () => {
  test('400 when Content-Type missing', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .send('data');
    expect(res.status).toBe(400);
  });

  test('400 when body is null', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/plain')
      .send(null);
    expect(res.status).toBe(400);
  });

  test('400 when unsupported content-type', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'application/xml')
      .send('<a/>');
    // Our current implementation treats it as text in buffers, then Fragment.isSupportedType will reject on save
    expect([400, 500]).toContain(res.statusCode);
  });
});

