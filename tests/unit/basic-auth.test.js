const request = require('supertest');
const app = require('../../src/app');

describe('Basic Auth Strategy', () => {
  test('valid credentials authenticate successfully', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .expect(200);
  });

  test('invalid credentials are rejected', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .auth('user1@email.com', 'wrongpassword')
      .expect(401);
  });

  test('non-existent user is rejected', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .auth('nonexistent@email.com', 'password')
      .expect(401);
  });

  test('empty credentials are rejected', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .auth('', '')
      .expect(401);
  });

  test('malformed auth header is rejected', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .set('Authorization', 'Basic invalid-base64')
      .expect(401);
  });
});


