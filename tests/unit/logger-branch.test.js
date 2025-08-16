describe('logger debug branch coverage', () => {
  const OLD = process.env.LOG_LEVEL;
  beforeAll(() => {
    process.env.LOG_LEVEL = 'debug';
    jest.resetModules();
  });
  afterAll(() => {
    process.env.LOG_LEVEL = OLD;
    jest.resetModules();
  });

  test('initializes with debug transport without throwing', () => {
    const logger = require('../../src/logger');
    expect(logger).toBeDefined();
    // exercise debug path
    expect(() => logger.debug('debug branch active')).not.toThrow();
  });
});


