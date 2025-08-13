const request = require('supertest');
const app = require('../../src/app');

describe('PUT /v1/fragments/:id success flow', () => {
  const user = 'user1@email.com';
  const pass = 'Test123!';

  test('updates an existing fragment and changes type', async () => {
    // Create a text fragment
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/plain')
      .send('original text')
      .expect(201);

    const id = createRes.body.data.fragment.id;

    // Update to markdown
    const updated = await request(app)
      .put(`/v1/fragments/${id}`)
      .auth(user, pass)
      .set('Content-Type', 'text/markdown')
      .send('# heading')
      .expect(200);

    expect(updated.body.status).toBe('ok');
    expect(updated.body.data.fragment.id).toBe(id);
    expect(updated.body.data.fragment.type).toBe('text/markdown');
    expect(updated.body.data.fragment.size).toBeGreaterThan(0);

    // Cleanup
    await request(app)
      .delete(`/v1/fragments/${id}`)
      .auth(user, pass)
      .expect(200);
  });
});

