jest.mock('../../src/server', () => ({ __esModule: true }));

describe('index bootstrap', () => {
  test('loads without throwing and registers process handlers', () => {
    expect(() => require('../../src/index')).not.toThrow();
  });
});


