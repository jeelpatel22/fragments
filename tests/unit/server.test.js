const EventEmitter = require('events');

jest.mock('../../src/app', () => {
  const app = {};
  app.listen = jest.fn((port, cb) => {
    if (typeof cb === 'function') cb();
    return {
      close: jest.fn((done) => (typeof done === 'function' ? done() : undefined)),
      on: jest.fn(),
    };
  });
  return app;
});

jest.mock('stoppable', () => (server) => server);

describe('server bootstrap', () => {
  test('starts the server and returns a stoppable instance', () => {
    process.env.PORT = '0';
    const server = require('../../src/server');
    expect(server).toBeDefined();
    expect(typeof server.close).toBe('function');
  });
});
