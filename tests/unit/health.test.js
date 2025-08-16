const request = require('supertest');
const app = require('../../src/app');

describe('Health Endpoint', () => {
  test('health endpoint returns 200', async () => {
    const res = await request(app)
      .get('/health')
      .expect(200);
  });

  test('health endpoint returns correct response structure', async () => {
    const res = await request(app)
      .get('/health')
      .expect(200);

    expect(res.body.status).toBe('ok');
    expect(res.body.data).toBeDefined();
    expect(res.body.data.health).toBe('ok');
  });

  test('health endpoint is accessible without authentication', async () => {
    const res = await request(app)
      .get('/health')
      .expect(200);
  });
});


