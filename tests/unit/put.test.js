const request = require('supertest');
const app = require('../../src/app');

describe('PUT /v1/fragments/:id', () => {
  const testUser = 'user1@email.com';
  const testPassword = 'Test123!';
  const testFragmentId = 'test-fragment-id';

  describe('Authentication', () => {
    test('returns 401 when no authentication provided', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .set('Content-Type', 'text/plain')
        .send('test data');
      
      expect(response.status).toBe(401);
    });

    test('returns 401 when invalid authentication provided', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .set('Authorization', 'Basic invalid-auth')
        .set('Content-Type', 'text/plain')
        .send('test data');
      
      expect(response.status).toBe(401);
    });
  });

  describe('Input Validation', () => {
    test('returns 400 when Content-Type header is missing', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .send('test data');
      
      expect(response.status).toBe(400);
      expect(response.body.error.message).toBe('Missing Content-Type header');
    });

    test('returns 400 when request body is invalid', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send(null);
      
      expect(response.status).toBe(400);
      expect(response.body.error.message).toBe('Invalid request body');
    });
  });

  describe('Basic Functionality', () => {
    test('PUT endpoint is accessible and returns 404 for non-existent fragment', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('test data');
      
      // Should return 404 since fragment doesn't exist
      expect(response.status).toBe(404);
      expect(response.body.error.message).toBe('Fragment not found');
    });
  });
});
