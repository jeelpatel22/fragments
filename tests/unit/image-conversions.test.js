const request = require('supertest');
const app = require('../../src/app');
const sharp = require('sharp');

const user = 'user1@email.com';
const pass = 'Test123!';

describe('Image conversions', () => {
  test('png -> jpeg, png -> webp', async () => {
    // Create a 1x1 red PNG
    const pngBuffer = await sharp({ create: { width: 1, height: 1, channels: 3, background: { r: 255, g: 0, b: 0 } } })
      .png()
      .toBuffer();

    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'image/png')
      .send(pngBuffer)
      .expect(201);
    const id = createRes.body.data.fragment.id;

    const jpgRes = await request(app)
      .get(`/v1/fragments/${id}.jpg`)
      .auth(user, pass)
      .expect(200);
    expect(jpgRes.headers['content-type']).toBe('image/jpeg');
    expect(Buffer.isBuffer(jpgRes.body)).toBe(true);

    const webpRes = await request(app)
      .get(`/v1/fragments/${id}.webp`)
      .auth(user, pass)
      .expect(200);
    expect(webpRes.headers['content-type']).toBe('image/webp');
    expect(Buffer.isBuffer(webpRes.body)).toBe(true);

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });

  test('jpeg -> png', async () => {
    const jpgBuffer = await sharp({ create: { width: 1, height: 1, channels: 3, background: { r: 0, g: 255, b: 0 } } })
      .jpeg()
      .toBuffer();

    const createRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'image/jpeg')
      .send(jpgBuffer)
      .expect(201);
    const id = createRes.body.data.fragment.id;

    const pngRes = await request(app)
      .get(`/v1/fragments/${id}.png`)
      .auth(user, pass)
      .expect(200);
    expect(pngRes.headers['content-type']).toBe('image/png');
    expect(Buffer.isBuffer(pngRes.body)).toBe(true);

    await request(app).delete(`/v1/fragments/${id}`).auth(user, pass).expect(200);
  });
});


