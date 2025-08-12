jest.mock('../../src/model/data/aws/ddbDocClient', () => ({
  send: jest.fn(async () => ({})),
}));

jest.mock('../../src/model/data/aws/s3Client', () => ({
  send: jest.fn(async (command) => {
    // Simulate GetObjectCommand returning a Body stream-like with on()
    return {
      Body: {
        on: (event, handler) => {
          if (event === 'data') handler(Buffer.from('x'));
          if (event === 'end') handler();
        },
      },
    };
  }),
}));

describe('aws data index higher coverage', () => {
  const OLD_ENV = process.env;
  beforeEach(() => {
    jest.resetModules();
    process.env = { ...OLD_ENV };
    process.env.AWS_REGION = 'us-east-1';
    process.env.AWS_DYNAMODB_TABLE_NAME = 'fragments';
    process.env.AWS_S3_BUCKET_NAME = 'test-bucket';
  });
  afterAll(() => {
    process.env = OLD_ENV;
  });

  test('exports perform without throwing under mocks', async () => {
    const aws = require('../../src/model/data/aws');
    const ownerId = 'u';
    const id = 'i';
    await expect(aws.writeFragment({ ownerId: 'u', id: 'i' })).resolves.toBeDefined();
    await expect(aws.readFragment(ownerId, id)).resolves.toBeUndefined();
    await expect(aws.writeFragmentData(ownerId, id, Buffer.from('a'))).resolves.toBeDefined();
    await expect(aws.readFragmentData(ownerId, id)).resolves.toBeInstanceOf(Buffer);
    await expect(aws.listFragments(ownerId, false)).resolves.toEqual([]);
    await expect(aws.deleteFragment(ownerId, id)).resolves.toBeUndefined();
  });
});
