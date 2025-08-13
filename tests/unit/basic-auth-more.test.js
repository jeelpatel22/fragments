const basic = require('../../src/auth/basic-auth');

describe('basic-auth module', () => {
  test('exports strategy and authenticate functions', () => {
    expect(typeof basic.strategy).toBe('function');
    expect(typeof basic.authenticate).toBe('function');
  });
});

