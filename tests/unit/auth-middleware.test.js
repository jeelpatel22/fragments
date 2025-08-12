jest.mock('passport', () => {
  return {
    authenticate: jest.fn((strategyName, opts, callback) => {
      return (req, res, next) => {
        const { err, user } = req.__mockAuth || {};
        callback(err, user);
      };
    }),
  };
});

const authMiddleware = require('../../src/auth/auth-middleware');

function makeRes() {
  const res = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
}

describe('auth-middleware', () => {
  test('returns 500 when passport reports error', () => {
    const req = { __mockAuth: { err: new Error('boom') } };
    const res = makeRes();
    const next = jest.fn();

    const mw = authMiddleware('http');
    mw(req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  test('returns 401 when no user', () => {
    const req = { __mockAuth: { err: null, user: null } };
    const res = makeRes();
    const next = jest.fn();

    const mw = authMiddleware('http');
    mw(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('attaches req.user and calls next on success', () => {
    const req = { __mockAuth: { err: null, user: 'user1@email.com' } };
    const res = makeRes();
    const next = jest.fn();

    const mw = authMiddleware('http');
    mw(req, res, next);

    expect(req.user).toBe('user1@email.com');
    expect(next).toHaveBeenCalled();
  });
});
