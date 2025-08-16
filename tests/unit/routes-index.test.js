const request = require('supertest');
const app = require('../../src/app');

describe('Routes Index', () => {
  test('root endpoint returns correct response', async () => {
    const res = await request(app)
      .get('/')
      .expect(200);

    expect(res.body.status).toBe('ok');
    expect(res.body.data).toBeDefined();
    expect(res.body.data.author).toBeDefined();
    expect(res.body.data.githubUrl).toBeDefined();
    expect(res.body.data.version).toBeDefined();
  });

  test('root endpoint sets cache control headers', async () => {
    const res = await request(app)
      .get('/')
      .expect(200);

    expect(res.headers['cache-control']).toBe('no-cache');
  });

  test('health endpoint returns correct response', async () => {
    const res = await request(app)
      .get('/health')
      .expect(200);

    expect(res.body.status).toBe('ok');
    expect(res.body.data.health).toBe('ok');
    expect(res.body.data.timestamp).toBeDefined();
  });

  test('API routes require authentication', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .expect(401);
  });

  test('authenticated API routes work', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .auth('user1@email.com', 'Test123!')
      .expect(200);
  });
});


