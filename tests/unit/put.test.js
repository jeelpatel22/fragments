const request = require('supertest');
const app = require('../../src/app');

describe('PUT /v1/fragments/:id', () => {
  const testUser = 'user1@email.com';
  const testPassword = 'Test123!';
  const testFragmentId = '123e4567-e89b-12d3-a456-426614174000';

  describe('Authentication', () => {
    test('unauthenticated requests are denied', () => {
      return request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .set('Content-Type', 'text/plain')
        .send('test data')
        .expect(401);
    });

    test('incorrect credentials are denied', () => {
      return request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth('wrong@email.com', 'incorrect')
        .set('Content-Type', 'text/plain')
        .send('test data')
        .expect(401);
    });
  });

  describe('Content-Type validation', () => {
    test('returns 400 when Content-Type header is missing', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .send('test data');

      expect(response.status).toBe(400);
      expect(response.body.error.message).toBe('Missing Content-Type header');
    });

    test('accepts valid content types', async () => {
      const validTypes = [
        'text/plain',
        'text/markdown',
        'text/html',
        'application/json',
        'application/yaml',
        'text/csv',
        'image/png'
      ];

      for (const contentType of validTypes) {
        const response = await request(app)
          .put(`/v1/fragments/${testFragmentId}`)
          .auth(testUser, testPassword)
          .set('Content-Type', contentType)
          .send('test data');

        // Should get 400 for empty/whitespace data, 404 for valid data
        expect([400, 404]).toContain(response.status);
      }
    });
  });

  describe('Request body validation', () => {
    test('returns 400 for null body', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send(null);

      expect(response.status).toBe(400);
      expect(response.body.error.message).toBe('Invalid request body');
    });

    test('returns 400 for undefined body', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send(undefined);

      expect(response.status).toBe(400);
      expect(response.body.error.message).toBe('Invalid request body');
    });

    test('accepts empty string body', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('');

      // Should get 400 for empty data
      expect(response.status).toBe(400);
    });

    test('accepts whitespace-only body', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('   ');

      // Should get 400 for whitespace-only data
      expect(response.status).toBe(400);
    });

    test('accepts valid string body', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('valid data');

      // Should get 404 since fragment doesn't exist, but body is valid
      expect(response.status).toBe(404);
    });

    test('accepts valid JSON body', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'application/json')
        .send({ key: 'value' });

      // Should get 404 since fragment doesn't exist, but body is valid
      expect(response.status).toBe(404);
    });

    test('accepts valid YAML body', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'application/yaml')
        .send('key: value');

      // Should get 404 since fragment doesn't exist, but body is valid
      expect(response.status).toBe(404);
    });

    test('accepts valid CSV body', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/csv')
        .send('name,age\nJohn,30');

      // Should get 404 since fragment doesn't exist, but body is valid
      expect(response.status).toBe(404);
    });

    test('accepts valid markdown body', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/markdown')
        .send('# Test Markdown');

      // Should get 404 since fragment doesn't exist, but body is valid
      expect(response.status).toBe(404);
    });

    test('accepts valid HTML body', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/html')
        .send('<h1>Test HTML</h1>');

      // Should get 404 since fragment doesn't exist, but body is valid
      expect(response.status).toBe(404);
    });

    test('accepts valid image body', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'image/png')
        .send(Buffer.from('fake-png-data'));

      // Should get 404 since fragment doesn't exist, but body is valid
      expect(response.status).toBe(404);
    });
  });

  describe('Fragment ID validation', () => {
    test('returns 404 for non-existent fragment', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('test data');

      expect(response.status).toBe(404);
      expect(response.body.error.message).toBe('Fragment not found');
    });

    test('handles malformed UUID format', async () => {
      const response = await request(app)
        .put('/v1/fragments/invalid-uuid-format')
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('test data');

      expect(response.status).toBe(404);
    });

    test('handles empty fragment ID', async () => {
      const response = await request(app)
        .put('/v1/fragments/')
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('test data');

      expect(response.status).toBe(404);
    });

    test('handles very long fragment ID', async () => {
      const longId = 'a'.repeat(1000);
      const response = await request(app)
        .put(`/v1/fragments/${longId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('test data');

      expect(response.status).toBe(404);
    });

    test('handles special characters in fragment ID', async () => {
      const specialId = 'test-id-with-special-chars!@#$%^&*()';
      const response = await request(app)
        .put(`/v1/fragments/${specialId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('test data');

      expect(response.status).toBe(404);
    });
  });

  describe('Data size validation', () => {
    test('accepts small data', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('a');

      // Should get 404 since fragment doesn't exist, but data size is valid
      expect(response.status).toBe(404);
    });

    test('accepts large data', async () => {
      const largeData = 'x'.repeat(100000); // 100KB
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send(largeData);

      // Should get 404 since fragment doesn't exist, but data size is valid
      expect(response.status).toBe(404);
    });

    test('accepts empty data', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('');

      // Should get 400 for empty data
      expect(response.status).toBe(400);
    });

    test('accepts whitespace-only data', async () => {
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send('   ');

      // Should get 400 for whitespace-only data
      expect(response.status).toBe(400);
    });
  });

  describe('Edge cases', () => {
    test('handles very long content type', async () => {
      const longContentType = 'text/plain; charset=utf-8; version=1.0; encoding=base64; ' + 'a'.repeat(1000);
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', longContentType)
        .send('test data');

      // Should get 400 for empty/whitespace data, 404 for valid data
      expect([400, 404]).toContain(response.status);
    });

    test('handles special characters in data', async () => {
      const specialData = 'Hello\nWorld\tTab\r\nNewLine!@#$%^&*()';
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send(specialData);

      // Should get 404 since fragment doesn't exist, but data is valid
      expect(response.status).toBe(404);
    });

    test('handles unicode characters in data', async () => {
      const unicodeData = 'Hello 世界 🌍 🚀';
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'text/plain')
        .send(unicodeData);

      // Should get 404 since fragment doesn't exist, but data is valid
      expect(response.status).toBe(404);
    });

    test('handles binary data', async () => {
      const binaryData = Buffer.from([0x00, 0x01, 0x02, 0x03, 0xFF]);
      const response = await request(app)
        .put(`/v1/fragments/${testFragmentId}`)
        .auth(testUser, testPassword)
        .set('Content-Type', 'application/octet-stream')
        .send(binaryData);

      // Should get 404 since fragment doesn't exist, but data is valid
      expect(response.status).toBe(404);
    });
  });
});
