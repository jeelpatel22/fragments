const request = require('supertest');
const app = require('../../src/app');

describe('DELETE /v1/fragments/:id', () => {
  test('unauthenticated requests are denied', async () => {
    const res = await request(app)
      .delete('/v1/fragments/test-id')
      .expect(401);
  });

  test('incorrect credentials are denied', async () => {
    const res = await request(app)
      .delete('/v1/fragments/test-id')
      .auth('wrong@email.com', 'incorrect')
      .expect(401);
  });

  test('returns 404 when fragment not found', async () => {
    const res = await request(app)
      .delete('/v1/fragments/non-existent-id')
      .auth('user1@email.com', 'Test123!')
      .expect(404);
  });

  test('successfully deletes existing fragment', async () => {
    // First create a fragment
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send('test data')
      .expect(201);

    const fragmentId = createRes.body.data.fragment.id;

    // Then delete it
    const deleteRes = await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!')
      .expect(200);

    expect(deleteRes.body.status).toBe('ok');

    // Verify it's deleted
    const getRes = await request(app)
      .get(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!')
      .expect(404);
  });
});

