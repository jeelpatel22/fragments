module.exports.createSuccessResponse = function (data) {
  return data !== undefined ? { status: 'ok', data } : { status: 'ok' };
};

module.exports.createErrorResponse = function (code, message) {
  return {
    status: 'error',
    error: {
      code,
      message,
    },
  };
};
