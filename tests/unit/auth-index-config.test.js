const path = require('path');

function freshImport() {
  jest.resetModules();
  return require('../../src/auth');
}

describe('auth/index configuration', () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...OLD_ENV };
    delete process.env.AWS_COGNITO_POOL_ID;
    delete process.env.AWS_COGNITO_CLIENT_ID;
    delete process.env.HTPASSWD_FILE;
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  test('throws when both Cognito and Basic are configured', () => {
    process.env.AWS_COGNITO_POOL_ID = 'pool';
    process.env.AWS_COGNITO_CLIENT_ID = 'client';
    process.env.HTPASSWD_FILE = path.join(__dirname, '../.htpasswd');

    expect(() => freshImport()).toThrow();
  });

  test('throws when neither is configured', () => {
    expect(() => freshImport()).toThrow();
  });
});

