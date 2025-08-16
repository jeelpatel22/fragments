const { createSuccessResponse, createErrorResponse } = require('../../src/response');

describe('API Responses', () => {
  test('createErrorResponse()', () => {
    const error = createErrorResponse(400, 'Bad Request');
    expect(error.status).toBe('error');
    expect(error.error.code).toBe(400);
    expect(error.error.message).toBe('Bad Request');
  });

  test('createSuccessResponse()', () => {
    const response = createSuccessResponse();
    expect(response.status).toBe('ok');
    expect(response.data).toBeUndefined();
  });

  test('createSuccessResponse(data)', () => {
    const data = { message: 'Success' };
    const response = createSuccessResponse(data);
    expect(response.status).toBe('ok');
    expect(response.data).toBe(data);
  });
});


