const request = require('supertest');
const app = require('../../src/app');

describe('Auth Index Configuration', () => {
  test('basic auth is used when HTPASSWD_FILE is set', async () => {
    // This test verifies that basic auth is working
    const res = await request(app)
      .get('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .expect(200);
  });

  test('authentication is required for protected routes', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .expect(401);
  });

  test('public routes are accessible without authentication', async () => {
    const res = await request(app)
      .get('/')
      .expect(200);
  });

  test('health endpoint is accessible without authentication', async () => {
    const res = await request(app)
      .get('/health')
      .expect(200);
  });
});


