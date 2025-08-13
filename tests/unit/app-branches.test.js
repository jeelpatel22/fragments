const request = require('supertest');
const express = require('express');

// Mock routes to inject a failing endpoint
jest.mock('../../src/routes', () => {
  const express = require('express');
  const router = express.Router();
  router.get('/fail', (req, res, next) => next(new Error('boom')));
  return router;
});

// Mock API routes as empty router
jest.mock('../../src/routes/api', () => {
  const express = require('express');
  return express.Router();
});

describe('app.js branches', () => {
  test('error handler returns 500 and triggers error branch', async () => {
    const app = require('../../src/app');
    const res = await request(app).get('/fail');
    expect(res.status).toBe(500);
    expect(res.body.status).toBe('error');
  });

  test('404 handler still returns 404 for unknown route', async () => {
    const app = require('../../src/app');
    const res = await request(app).get('/no-such');
    expect(res.status).toBe(404);
  });
});

