const request = require('supertest');
const app = require('../../src/app');

describe('GET /v1/fragments/:id(.ext) additional', () => {
  const user = 'user1@email.com';
  const pass = 'Test123!';

  test('returns raw data when no extension requested', async () => {
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/plain')
      .send('hello raw')
      .expect(201);

    const id = createRes.body.data.fragment.id;

    const res = await request(app)
      .get(`/v1/fragments/${id}`)
      .auth(user, pass)
      .expect(200);

    expect(res.text).toBe('hello raw');

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass);
  });

  test('unsupported conversion returns 415', async () => {
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'application/json')
      .send({ x: 1 })
      .expect(201);

    const id = createRes.body.data.fragment.id;

    const res = await request(app)
      .get(`/v1/fragments/${id}.png`)
      .auth(user, pass)
      .expect(415);

    expect(res.body.status).toBe('error');

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass);
  });
});


