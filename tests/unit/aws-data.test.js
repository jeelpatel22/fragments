/**********************
 * NOTE: These tests only verify module shapes load under benign env.
 * They do not make any network calls.
 **********************/

describe('AWS data layer modules', () => {
  const OLD_ENV = process.env;
  beforeEach(() => {
    jest.resetModules();
    process.env = { ...OLD_ENV };
    process.env.AWS_REGION = 'us-east-1';
    process.env.AWS_DYNAMODB_TABLE_NAME = 'fragments';
    process.env.AWS_S3_BUCKET_NAME = 'test-bucket';
    process.env.AWS_S3_ENDPOINT_URL = 'http://localhost:4566';
    process.env.AWS_DYNAMODB_ENDPOINT_URL = 'http://localhost:8000';
    process.env.AWS_ACCESS_KEY_ID = 'test';
    process.env.AWS_SECRET_ACCESS_KEY = 'test';
  });
  afterAll(() => {
    process.env = OLD_ENV;
  });

  test('ddbDocClient loads', () => {
    const ddbDocClient = require('../../src/model/data/aws/ddbDocClient');
    expect(ddbDocClient).toBeDefined();
    expect(typeof ddbDocClient.send).toBe('function');
  });

  test('s3Client loads', () => {
    const s3Client = require('../../src/model/data/aws/s3Client');
    expect(s3Client).toBeDefined();
    expect(typeof s3Client.send).toBe('function');
  });

  test('aws data index exports functions', () => {
    const aws = require('../../src/model/data/aws');
    expect(typeof aws.writeFragment).toBe('function');
    expect(typeof aws.readFragment).toBe('function');
    expect(typeof aws.writeFragmentData).toBe('function');
    expect(typeof aws.readFragmentData).toBe('function');
    expect(typeof aws.listFragments).toBe('function');
    expect(typeof aws.deleteFragment).toBe('function');
  });
});


