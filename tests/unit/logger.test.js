const logger = require('../../src/logger');

describe('Logger Configuration', () => {
  test('logger is properly configured', () => {
    expect(logger).toBeDefined();
    expect(typeof logger.info).toBe('function');
    expect(typeof logger.error).toBe('function');
    expect(typeof logger.warn).toBe('function');
    expect(typeof logger.debug).toBe('function');
  });

  test('logger can log different levels', () => {
    // These tests verify the logger functions exist and don't throw errors
    expect(() => logger.info('test info')).not.toThrow();
    expect(() => logger.error('test error')).not.toThrow();
    expect(() => logger.warn('test warning')).not.toThrow();
    expect(() => logger.debug('test debug')).not.toThrow();
  });

  test('logger handles objects and strings', () => {
    expect(() => logger.info({ key: 'value' })).not.toThrow();
    expect(() => logger.info('simple string')).not.toThrow();
    expect(() => logger.error(new Error('test error'))).not.toThrow();
  });
});


