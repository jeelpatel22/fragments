const path = require('path');
const fs = require('fs');

function freshImport() {
  jest.resetModules();
  return require('../../src/auth');
}

describe('auth/index configuration', () => {
  const OLD_ENV = process.env;
  const mockHtpasswdPath = path.join(__dirname, '../.htpasswd');

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...OLD_ENV };
    delete process.env.AWS_COGNITO_POOL_ID;
    delete process.env.AWS_COGNITO_CLIENT_ID;
    delete process.env.HTPASSWD_FILE;
    delete process.env.NODE_ENV;
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  describe('Production environment scenarios', () => {
    test('production with Cognito configured', () => {
      process.env.NODE_ENV = 'production';
      process.env.AWS_COGNITO_POOL_ID = 'us-east-1_abcdef123';
      process.env.AWS_COGNITO_CLIENT_ID = '1234567890abcdefghijklmnop';
      
      expect(() => freshImport()).not.toThrow();
    });

    test('production with HTPASSWD fallback when Cognito not available', () => {
      process.env.NODE_ENV = 'production';
      process.env.HTPASSWD_FILE = mockHtpasswdPath;
      
      expect(() => freshImport()).not.toThrow();
    });

    test('production with no authentication throws error', () => {
      process.env.NODE_ENV = 'production';
      
      expect(() => freshImport()).toThrow('❌ Production environment: No authentication configuration found');
    });
  });

  describe('Local development scenarios', () => {
    test('local development with HTPASSWD configured', () => {
      process.env.NODE_ENV = 'development';
      process.env.HTPASSWD_FILE = mockHtpasswdPath;
      
      expect(() => freshImport()).not.toThrow();
    });

    test('local development with Cognito fallback when HTPASSWD not available', () => {
      process.env.NODE_ENV = 'development';
      process.env.AWS_COGNITO_POOL_ID = 'us-east-1_abcdef123';
      process.env.AWS_COGNITO_CLIENT_ID = '1234567890abcdefghijklmnop';
      
      expect(() => freshImport()).not.toThrow();
    });

    test('local development with no authentication throws error', () => {
      process.env.NODE_ENV = 'development';
      
      expect(() => freshImport()).toThrow('❌ Local development: No authentication configuration found');
    });

    test('no NODE_ENV (defaults to local development) with HTPASSWD', () => {
      process.env.HTPASSWD_FILE = mockHtpasswdPath;
      
      expect(() => freshImport()).not.toThrow();
    });

    test('no NODE_ENV (defaults to local development) with Cognito', () => {
      process.env.AWS_COGNITO_POOL_ID = 'us-east-1_abcdef123';
      process.env.AWS_COGNITO_CLIENT_ID = '1234567890abcdefghijklmnop';
      
      expect(() => freshImport()).not.toThrow();
    });

    test('no NODE_ENV (defaults to local development) with no auth throws error', () => {
      expect(() => freshImport()).toThrow('❌ Local development: No authentication configuration found');
    });
  });

  describe('Mixed configuration scenarios', () => {
    test('throws when both Cognito and Basic are configured', () => {
      // Set NODE_ENV to a value that's neither 'production' nor 'development'
      // to trigger the default logic that throws error when both configured
      process.env.NODE_ENV = 'test';
      process.env.AWS_COGNITO_POOL_ID = 'us-east-1_abcdef123';
      process.env.AWS_COGNITO_CLIENT_ID = '1234567890abcdefghijklmnop';
      process.env.HTPASSWD_FILE = mockHtpasswdPath;

      // The current logic throws an error when both are configured
      expect(() => freshImport()).toThrow('❌ Both Cognito and Basic auth cannot be configured simultaneously');
    });

    test('throws when neither is configured', () => {
      expect(() => freshImport()).toThrow('❌ Local development: No authentication configuration found');
    });

    test('only Cognito configured (no HTPASSWD)', () => {
      process.env.AWS_COGNITO_POOL_ID = 'us-east-1_abcdef123';
      process.env.AWS_COGNITO_CLIENT_ID = '1234567890abcdefghijklmnop';
      
      expect(() => freshImport()).not.toThrow();
    });

    test('only HTPASSWD configured (no Cognito)', () => {
      process.env.HTPASSWD_FILE = mockHtpasswdPath;
      
      expect(() => freshImport()).not.toThrow();
    });
  });

  describe('Edge cases', () => {
    test('production with only Cognito pool ID (missing client ID)', () => {
      process.env.NODE_ENV = 'production';
      process.env.AWS_COGNITO_POOL_ID = 'pool';
      // Missing AWS_COGNITO_CLIENT_ID
      
      expect(() => freshImport()).toThrow('❌ Production environment: No authentication configuration found');
    });

    test('production with only Cognito client ID (missing pool ID)', () => {
      process.env.NODE_ENV = 'production';
      process.env.AWS_COGNITO_CLIENT_ID = 'client';
      // Missing AWS_COGNITO_POOL_ID
      
      expect(() => freshImport()).toThrow('❌ Production environment: No authentication configuration found');
    });

    test('production with partial Cognito config falls back to HTPASSWD', () => {
      process.env.NODE_ENV = 'production';
      process.env.AWS_COGNITO_POOL_ID = 'pool';
      // Missing AWS_COGNITO_CLIENT_ID
      process.env.HTPASSWD_FILE = mockHtpasswdPath;
      
      expect(() => freshImport()).not.toThrow();
    });

    test('local development with partial Cognito config falls back to HTPASSWD', () => {
      process.env.NODE_ENV = 'development';
      process.env.AWS_COGNITO_POOL_ID = 'pool';
      // Missing AWS_COGNITO_CLIENT_ID
      process.env.HTPASSWD_FILE = mockHtpasswdPath;
      
      expect(() => freshImport()).not.toThrow();
    });

    test('local development with partial Cognito config and no HTPASSWD throws error', () => {
      process.env.NODE_ENV = 'development';
      process.env.AWS_COGNITO_POOL_ID = 'pool';
      // Missing AWS_COGNITO_CLIENT_ID
      // No HTPASSWD_FILE
      
      expect(() => freshImport()).toThrow('❌ Local development: No authentication configuration found');
    });

    test('production with partial Cognito config and no HTPASSWD throws error', () => {
      process.env.NODE_ENV = 'production';
      process.env.AWS_COGNITO_POOL_ID = 'pool';
      // Missing AWS_COGNITO_CLIENT_ID
      // No HTPASSWD_FILE
      
      expect(() => freshImport()).toThrow('❌ Production environment: No authentication configuration found');
    });
  });

  describe('Environment variable combinations', () => {
    test('NODE_ENV=production with all variables set', () => {
      process.env.NODE_ENV = 'production';
      process.env.AWS_COGNITO_POOL_ID = 'us-east-1_abcdef123';
      process.env.AWS_COGNITO_CLIENT_ID = '1234567890abcdefghijklmnop';
      process.env.HTPASSWD_FILE = mockHtpasswdPath;
      
      // Production environment prefers Cognito when both are available
      expect(() => freshImport()).not.toThrow();
    });

    test('NODE_ENV=development with all variables set', () => {
      process.env.NODE_ENV = 'development';
      process.env.AWS_COGNITO_POOL_ID = 'us-east-1_abcdef123';
      process.env.AWS_COGNITO_CLIENT_ID = '1234567890abcdefghijklmnop';
      process.env.HTPASSWD_FILE = mockHtpasswdPath;
      
      // Development environment prefers HTPASSWD when both are available
      expect(() => freshImport()).not.toThrow();
    });

    test('NODE_ENV=test with all variables set', () => {
      process.env.NODE_ENV = 'test';
      process.env.AWS_COGNITO_POOL_ID = 'us-east-1_abcdef123';
      process.env.AWS_COGNITO_CLIENT_ID = '1234567890abcdefghijklmnop';
      process.env.HTPASSWD_FILE = mockHtpasswdPath;
      
      // Test environment falls back to the default logic which throws error when both configured
      expect(() => freshImport()).toThrow('❌ Both Cognito and Basic auth cannot be configured simultaneously');
    });

    test('NODE_ENV=staging with all variables set', () => {
      process.env.NODE_ENV = 'staging';
      process.env.AWS_COGNITO_POOL_ID = 'us-east-1_abcdef123';
      process.env.AWS_COGNITO_CLIENT_ID = '1234567890abcdefghijklmnop';
      process.env.HTPASSWD_FILE = mockHtpasswdPath;
      
      // Staging environment falls back to the default logic which throws error when both configured
      expect(() => freshImport()).toThrow('❌ Both Cognito and Basic auth cannot be configured simultaneously');
    });
  });
});


