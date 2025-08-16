const request = require('supertest');
const app = require('../../src/app');

const user = 'user1@email.com';
const pass = 'Test123!';

describe('GET /v1/fragments/:id.ext unsupported/edge branches', () => {
  test('markdown -> json returns 415', async () => {
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/markdown')
      .send('# md')
      .expect(201);
    const id = createRes.body.data.fragment.id;

    await request(app)
      .get(`/v1/fragments/${id}.json`)
      .auth(user, pass)
      .expect(415);

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });

  test('invalid YAML -> json returns 415', async () => {
    const badYaml = 'a: 1\nb: : :';
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'application/yaml')
      .send(badYaml)
      .expect(201);
    const id = createRes.body.data.fragment.id;

    await request(app)
      .get(`/v1/fragments/${id}.json`)
      .auth(user, pass)
      .expect(415);

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });

  test('csv -> yaml unsupported returns 415', async () => {
    const csv = 'a,b\n1,2\n';
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/csv')
      .send(csv)
      .expect(201);
    const id = createRes.body.data.fragment.id;

    await request(app)
      .get(`/v1/fragments/${id}.yaml`)
      .auth(user, pass)
      .expect(415);

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });

  test('image png -> gif unsupported returns 415', async () => {
    const sharp = require('sharp');
    const pngBuffer = await sharp({ create: { width: 1, height: 1, channels: 3, background: { r: 1, g: 1, b: 1 } } }).png().toBuffer();
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'image/png')
      .send(pngBuffer)
      .expect(201);
    const id = createRes.body.data.fragment.id;

    await request(app)
      .get(`/v1/fragments/${id}.gif`)
      .auth(user, pass)
      .expect(415);

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });

  test('unknown extension returns 415', async () => {
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/plain')
      .send('hello')
      .expect(201);
    const id = createRes.body.data.fragment.id;

    await request(app)
      .get(`/v1/fragments/${id}.xyz`)
      .auth(user, pass)
      .expect(415);

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });
});


