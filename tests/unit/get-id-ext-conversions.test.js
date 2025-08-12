const request = require('supertest');
const app = require('../../src/app');

const user = 'user1@email.com';
const pass = 'Test123!';

describe('GET /v1/fragments/:id.ext text conversions', () => {
  test('markdown -> html, markdown -> text', async () => {
    const md = '# Title\nParagraph';
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/markdown')
      .send(md)
      .expect(201);
    const id = createRes.body.data.fragment.id;

    const htmlRes = await request(app)
      .get(`/v1/fragments/${id}.html`)
      .auth(user, pass)
      .expect(200);
    expect(htmlRes.headers['content-type']).toBe('text/html; charset=utf-8');
    expect(htmlRes.text).toContain('<h1>Title</h1>');

    const txtRes = await request(app)
      .get(`/v1/fragments/${id}.txt`)
      .auth(user, pass)
      .expect(200);
    expect(txtRes.headers['content-type']).toContain('text/plain');
    expect(txtRes.text).toContain('# Title');

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });

  test('html -> text', async () => {
    const html = '<h1>Hello</h1><p>World</p>';
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/html')
      .send(html)
      .expect(201);
    const id = createRes.body.data.fragment.id;

    const txtRes = await request(app)
      .get(`/v1/fragments/${id}.txt`)
      .auth(user, pass)
      .expect(200);
    expect(txtRes.headers['content-type']).toContain('text/plain');
    expect(txtRes.text).toContain('Hello');

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });

  test('json -> yaml, json -> text', async () => {
    const obj = { a: 1, b: 'x' };
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'application/json')
      .send(obj)
      .expect(201);
    const id = createRes.body.data.fragment.id;

    const yamlRes = await request(app)
      .get(`/v1/fragments/${id}.yaml`)
      .auth(user, pass)
      .expect(200);
    expect(yamlRes.headers['content-type']).toContain('application/yaml');
    expect(yamlRes.text).toMatch(/a:\s*1/);

    const txtRes = await request(app)
      .get(`/v1/fragments/${id}.txt`)
      .auth(user, pass)
      .expect(200);
    expect(txtRes.headers['content-type']).toContain('text/plain');
    expect(() => JSON.parse(txtRes.text)).not.toThrow();

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });

  test('yaml -> json', async () => {
    const yaml = 'a: 1\nb: x\n';
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'application/yaml')
      .send(yaml)
      .expect(201);
    const id = createRes.body.data.fragment.id;

    const jsonRes = await request(app)
      .get(`/v1/fragments/${id}.json`)
      .auth(user, pass)
      .expect(200);
    expect(jsonRes.headers['content-type']).toContain('application/json');
    const parsed = JSON.parse(jsonRes.text);
    expect(parsed.a).toBe(1);
    expect(parsed.b).toBe('x');

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });

  test('csv -> json, csv -> text', async () => {
    const csv = 'a,b\n1,2\n3,4\n';
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/csv')
      .send(csv)
      .expect(201);
    const id = createRes.body.data.fragment.id;

    const jsonRes = await request(app)
      .get(`/v1/fragments/${id}.json`)
      .auth(user, pass)
      .expect(200);
    expect(jsonRes.headers['content-type']).toContain('application/json');
    const arr = JSON.parse(jsonRes.text);
    expect(Array.isArray(arr)).toBe(true);
    expect(arr.length).toBe(2);
    expect(arr[0]).toHaveProperty('a', '1');

    const txtRes = await request(app)
      .get(`/v1/fragments/${id}.txt`)
      .auth(user, pass)
      .expect(200);
    expect(txtRes.headers['content-type']).toContain('text/plain');
    expect(txtRes.text).toContain('a,b');

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });
});
