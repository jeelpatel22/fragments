const request = require('supertest');
const app = require('../../src/app');

describe('POST /v1/fragments', () => {
  test('unauthenticated requests are denied', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .set('Content-Type', 'text/plain')
      .send('test data')
      .expect(401);
  });

  test('incorrect credentials are denied', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('wrong@email.com', 'incorrect')
      .set('Content-Type', 'text/plain')
      .send('test data')
      .expect(401);
  });

  test('returns 400 when Content-Type header is missing', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .send('test data')
      .expect(400);

    expect(res.body.error.message).toBe('Missing Content-Type header');
  });

  test('successfully creates text fragment', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send('test data')
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment).toBeDefined();
    expect(res.body.data.fragment.ownerId).toBe('user1@email.com');
    expect(res.body.data.fragment.type).toBe('text/plain');
    expect(res.body.data.fragment.size).toBe(9); // 'test data' length
    expect(res.headers.location).toContain('/v1/fragments/');

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('successfully creates JSON fragment', async () => {
    const jsonData = { message: 'test', count: 42 };
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'application/json')
      .send(jsonData)
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment.type).toBe('application/json');

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('returns 400 when request body is invalid', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send(null)
      .expect(400);

    expect(res.body.error.message).toBe('Invalid request body');
  });

  // Additional tests to improve coverage
  test('successfully creates markdown fragment', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/markdown')
      .send('# Test Markdown\n\nThis is a test.')
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment.type).toBe('text/markdown');
    expect(res.body.data.fragment.size).toBe(32);

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('successfully creates HTML fragment', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/html')
      .send('<h1>Test HTML</h1><p>This is a test.</p>')
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment.type).toBe('text/html');
    expect(res.body.data.fragment.size).toBe(40);

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('successfully creates YAML fragment', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'application/yaml')
      .send('name: Test\nvalue: 42')
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment.type).toBe('application/yaml');
    expect(res.body.data.fragment.size).toBe(20);

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('successfully creates CSV fragment', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/csv')
      .send('name,age\nJohn,30\nJane,25')
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment.type).toBe('text/csv');
    expect(res.body.data.fragment.size).toBe(24);

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('successfully creates image fragment', async () => {
    const imageData = Buffer.from('fake-png-data');
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'image/png')
      .send(imageData)
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment.type).toBe('image/png');
    expect(res.body.data.fragment.size).toBe(13);

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('returns 400 for unsupported content type', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'application/unsupported')
      .send('test data')
      .expect(400);

    expect(res.body.error.message).toBe('Invalid request body');
  });

  test('handles large data successfully', async () => {
    const largeData = 'x'.repeat(100000); // 100KB
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send(largeData)
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment.size).toBe(100000);

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('handles special characters in data', async () => {
    const specialData = 'Hello\nWorld\tTab\r\nNewLine';
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send(specialData)
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment.size).toBe(24);

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('handles empty string data', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send('')
      .expect(400);

    expect(res.body.error.message).toBe('Invalid request body');
  });

  test('handles whitespace-only data', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send('   ')
      .expect(201);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.fragment.size).toBe(3);

    // Clean up
    const fragmentId = res.body.data.fragment.id;
    await request(app)
      .delete(`/v1/fragments/${fragmentId}`)
      .auth('user1@email.com', 'Test123!');
  });

  test('handles undefined data', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send(undefined)
      .expect(400);

    expect(res.body.error.message).toBe('Invalid request body');
  });

  test('handles null data', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .set('Content-Type', 'text/plain')
      .send(null)
      .expect(400);

    expect(res.body.error.message).toBe('Invalid request body');
  });
});


