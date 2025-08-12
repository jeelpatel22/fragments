const request = require('supertest');
const app = require('../../src/app');

describe('GET /v1/fragments/:id/info', () => {
  test('unauthenticated requests are denied', async () => {
    const res = await request(app)
      .get('/v1/fragments/test-id/info')
      .expect(401);
  });

  test('incorrect credentials are denied', async () => {
    const res = await request(app)
      .get('/v1/fragments/test-id/info')
      .auth('wrong@email.com', 'incorrect')
      .expect(401);
  });

  test('returns 404 when fragment not found', async () => {
    const res = await request(app)
      .get('/v1/fragments/non-existent-id/info')
      .auth('user1@email.com', 'Test123!')
      .expect(404);
  });

  test('successfully retrieves fragment info', async () => {
    // First create a fragment
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send('test data')
      .expect(201);

    const fragmentId = createRes.body.data.fragment.id;

    // Then get its info
    const infoRes = await request(app)
      .get(`/v1/fragments/${fragmentId}/info`)
      .auth('user1@email.com', 'Test123!')
      .expect(200);

    expect(infoRes.body.status).toBe('ok');
    expect(infoRes.body.data).toBeDefined();
    expect(infoRes.body.data.fragment).toBeDefined();
    expect(infoRes.body.data.fragment.id).toBe(fragmentId);
    expect(infoRes.body.data.fragment.ownerId).toBe('user1@email.com');
    expect(infoRes.body.data.fragment.type).toBe('text/plain');

    // Clean up
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });
});
