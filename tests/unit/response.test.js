const { createErrorResponse, createSuccessResponse } = require('../../src/response');

describe('API Responses', () => {
  test('createErrorResponse()', () => {
    const result = createErrorResponse(404, 'not found');
    expect(result).toEqual({
      status: 'error',
      error: { code: 404, message: 'not found' },
    });
  });

  test('createSuccessResponse()', () => {
    expect(createSuccessResponse()).toEqual({ status: 'ok' });
  });

  test('createSuccessResponse(data)', () => {
    const result = createSuccessResponse({ a: 1 });
    expect(result).toEqual({ status: 'ok', a: 1 });
  });
});
