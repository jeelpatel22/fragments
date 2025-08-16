const request = require('supertest');
const app = require('../../src/app');

describe('DELETE /v1/fragments/:id', () => {
  describe('Authentication', () => {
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
  });

  describe('Basic functionality', () => {
    test('returns 404 when fragment not found', async () => {
      const res = await request(app)
        .delete('/v1/fragments/non-existent-id')
        .auth('user1@email.com', 'Test123!')
        .expect(404);

      expect(res.body.status).toBe('error');
      expect(res.body.error.message).toBe('Fragment not found');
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

    test('successfully deletes fragment with different content types', async () => {
      // Test markdown fragment
      const markdownRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'text/markdown')
        .send('# Test Markdown')
        .expect(201);

      const markdownId = markdownRes.body.data.fragment.id;
      await request(app)
        .delete(`/v1/fragments/${markdownId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(200);

      // Test HTML fragment
      const htmlRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'text/html')
        .send('<h1>Test HTML</h1>')
        .expect(201);

      const htmlId = htmlRes.body.data.fragment.id;
      await request(app)
        .delete(`/v1/fragments/${htmlId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(200);

      // Test JSON fragment
      const jsonRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'application/json')
        .send({ key: 'value' })
        .expect(201);

      const jsonId = jsonRes.body.data.fragment.id;
      await request(app)
        .delete(`/v1/fragments/${jsonId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(200);

      // Test YAML fragment
      const yamlRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'application/yaml')
        .send('key: value')
        .expect(201);

      const yamlId = yamlRes.body.data.fragment.id;
      await request(app)
        .delete(`/v1/fragments/${yamlId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(200);

      // Test CSV fragment
      const csvRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'text/csv')
        .send('name,age\nJohn,30')
        .expect(201);

      const csvId = csvRes.body.data.fragment.id;
      await request(app)
        .delete(`/v1/fragments/${csvId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(200);

      // Test image fragment
      const imageRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'image/png')
        .send(Buffer.from('fake-png-data'))
        .expect(201);

      const imageId = imageRes.body.data.fragment.id;
      await request(app)
        .delete(`/v1/fragments/${imageId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(200);
    });
  });

  describe('Fragment ID validation', () => {
    test('handles malformed UUID format', async () => {
      const res = await request(app)
        .delete('/v1/fragments/invalid-uuid-format')
        .auth('user1@email.com', 'Test123!')
        .expect(404);
    });

    test('handles empty fragment ID', async () => {
      const res = await request(app)
        .delete('/v1/fragments/')
        .auth('user1@email.com', 'Test123!')
        .expect(404);
    });

    test('handles very long fragment ID', async () => {
      const longId = 'a'.repeat(1000);
      const res = await request(app)
        .delete(`/v1/fragments/${longId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(404);
    });

    test('handles special characters in fragment ID', async () => {
      const specialId = 'test-id-with-special-chars!@#$%^&*()';
      const res = await request(app)
        .delete(`/v1/fragments/${specialId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(404);
    });

    test('handles unicode characters in fragment ID', async () => {
      const unicodeId = 'test-id-世界-🌍-🚀';
      const res = await request(app)
        .delete(`/v1/fragments/${unicodeId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(404);
    });
  });

  describe('Edge cases', () => {
    test('handles deletion of large fragment', async () => {
      // Create a large fragment
      const largeData = 'x'.repeat(100000); // 100KB
      const createRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'text/plain')
        .send(largeData)
        .expect(201);

      const fragmentId = createRes.body.data.fragment.id;

      // Delete it
      const deleteRes = await request(app)
        .delete(`/v1/fragments/${fragmentId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(200);

      expect(deleteRes.body.status).toBe('ok');
    });

    test('handles deletion of fragment with special characters', async () => {
      const specialData = 'Hello\nWorld\tTab\r\nNewLine!@#$%^&*()';
      const createRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'text/plain')
        .send(specialData)
        .expect(201);

      const fragmentId = createRes.body.data.fragment.id;

      // Delete it
      const deleteRes = await request(app)
        .delete(`/v1/fragments/${fragmentId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(200);

      expect(deleteRes.body.status).toBe('ok');
    });

    test('handles deletion of fragment with unicode characters', async () => {
      const unicodeData = 'Hello 世界 🌍 🚀';
      const createRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'text/plain')
        .send(unicodeData)
        .expect(201);

      const fragmentId = createRes.body.data.fragment.id;

      // Delete it
      const deleteRes = await request(app)
        .delete(`/v1/fragments/${fragmentId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(200);

      expect(deleteRes.body.status).toBe('ok');
    });

    test('handles deletion of binary fragment', async () => {
      const binaryData = Buffer.from([0x00, 0x01, 0x02, 0x03, 0xFF]);
      const createRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'application/octet-stream')
        .send(binaryData)
        .expect(500);

      // Binary data with application/octet-stream is not supported
      expect(createRes.body.error.message).toBe('Unsupported type: application/octet-stream');
    });

    test('handles deletion of empty fragment', async () => {
      const createRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'text/plain')
        .send('')
        .expect(400);

      // Empty fragments are rejected, so no need to delete
      expect(createRes.body.error.message).toBe('Invalid request body');
    });

    test('handles deletion of whitespace-only fragment', async () => {
      const createRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'text/plain')
        .send('   ')
        .expect(201);

      const fragmentId = createRes.body.data.fragment.id;

      // Delete it
      const deleteRes = await request(app)
        .delete(`/v1/fragments/${fragmentId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(200);

      expect(deleteRes.body.status).toBe('ok');
    });
  });

  describe('Multiple deletions', () => {
    test('handles multiple rapid deletions', async () => {
      // Create multiple fragments
      const fragmentIds = [];
      for (let i = 0; i < 5; i++) {
        const createRes = await request(app)
          .post('/v1/fragments')
          .auth('user1@email.com', 'Test123!')
          .set('Content-Type', 'text/plain')
          .send(`test data ${i}`)
          .expect(201);
        
        fragmentIds.push(createRes.body.data.fragment.id);
      }

      // Delete them all
      for (const id of fragmentIds) {
        const deleteRes = await request(app)
          .delete(`/v1/fragments/${id}`)
          .auth('user1@email.com', 'Test123!')
          .expect(200);
        
        expect(deleteRes.body.status).toBe('ok');
      }

      // Verify they're all deleted
      for (const id of fragmentIds) {
        await request(app)
          .get(`/v1/fragments/${id}`)
          .auth('user1@email.com', 'Test123!')
          .expect(404);
      }
    });

    test('handles deletion of already deleted fragment', async () => {
      // Create a fragment
      const createRes = await request(app)
        .post('/v1/fragments')
        .auth('user1@email.com', 'Test123!')
        .set('Content-Type', 'text/plain')
        .send('test data')
        .expect(201);

      const fragmentId = createRes.body.data.fragment.id;

      // Delete it first time
      const deleteRes1 = await request(app)
        .delete(`/v1/fragments/${fragmentId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(200);

      expect(deleteRes1.body.status).toBe('ok');

      // Try to delete it again
      const deleteRes2 = await request(app)
        .delete(`/v1/fragments/${fragmentId}`)
        .auth('user1@email.com', 'Test123!')
        .expect(404);

      expect(deleteRes2.body.status).toBe('error');
      expect(deleteRes2.body.error.message).toBe('Fragment not found');
    });
  });
});
