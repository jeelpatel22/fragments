const request = require('supertest');
const app = require('../../src/app');

describe('POST /v1/fragments', () => {
  test('unauthenticated requests are denied', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .set('Content-Type', 'text/plain')
      .send('test data')
      .expect(401);
  });

  test('incorrect credentials are denied', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('wrong@email.com', 'incorrect')
      .set('Content-Type', 'text/plain')
      .send('test data')
      .expect(401);
  });

  test('returns 400 when Content-Type header is missing', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .send('test data')
      .expect(400);

    expect(res.body.error.message).toBe('Missing Content-Type header');
  });

  test('successfully creates text fragment', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send('test data')
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment).toBeDefined();
    expect(res.body.data.fragment.ownerId).toBe('user1@email.com');
    expect(res.body.data.fragment.type).toBe('text/plain');
    expect(res.body.data.fragment.size).toBe(9); // 'test data' length
    expect(res.headers.location).toContain('/v1/fragments/');

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('successfully creates JSON fragment', async () => {
    const jsonData = { message: 'test', count: 42 };
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'application/json')
      .send(jsonData)
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment.type).toBe('application/json');

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('returns 400 when request body is invalid', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send(null)
      .expect(400);

    expect(res.body.error.message).toBe('Invalid request body');
  });
});

