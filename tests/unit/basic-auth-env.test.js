describe('basic-auth env guard', () => {
  const OLD_ENV = process.env;
  beforeEach(() => {
    jest.resetModules();
    process.env = { ...OLD_ENV };
  });
  afterAll(() => {
    process.env = OLD_ENV;
  });

  test('throws when HTPASSWD_FILE is missing', () => {
    delete process.env.HTPASSWD_FILE;
    expect(() => {
      jest.isolateModules(() => {
        require('../../src/auth/basic-auth');
      });
    }).toThrow();
  });
});


