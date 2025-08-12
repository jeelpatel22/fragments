const request = require('supertest');
const app = require('../../src/app');

describe('GET /v1/fragments', () => {
  test('unauthenticated requests are denied', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .expect(401);
  });

  test('incorrect credentials are denied', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .auth('wrong@email.com', 'incorrect')
      .expect(401);
  });

  test('authenticated users get a fragments array', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .auth('user1@email.com', 'Test123!');
    
    expect(res.statusCode).toBe(200);
    // The response should be an array (either empty or with fragment IDs)
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('authenticated users can get expanded fragments', async () => {
    const res = await request(app)
      .get('/v1/fragments?expand=1')
      .auth('user1@email.com', 'Test123!');
    
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.data).toBeDefined();
    expect(Array.isArray(res.body.data.fragments)).toBe(true);
  });
});
