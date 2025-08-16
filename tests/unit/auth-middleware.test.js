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
  describe('Error handling', () => {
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

    test('returns 500 when passport reports error with custom message', () => {
      const req = { __mockAuth: { err: new Error('Authentication failed') } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    test('returns 500 when passport reports error with null user', () => {
      const req = { __mockAuth: { err: new Error('boom'), user: null } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    test('returns 500 when passport reports error with undefined user', () => {
      const req = { __mockAuth: { err: new Error('boom'), user: undefined } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Authentication failure', () => {
    test('returns 401 when no user', () => {
      const req = { __mockAuth: { err: null, user: null } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    test('returns 401 when user is undefined', () => {
      const req = { __mockAuth: { err: null, user: undefined } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    test('returns 401 when user is empty string', () => {
      const req = { __mockAuth: { err: null, user: '' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    test('returns 401 when user is false', () => {
      const req = { __mockAuth: { err: null, user: false } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    test('returns 401 when user is 0', () => {
      const req = { __mockAuth: { err: null, user: 0 } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Successful authentication', () => {
    test('attaches req.user and calls next on success', () => {
      const req = { __mockAuth: { err: null, user: 'user1@email.com' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(req.user).toBe('user1@email.com');
      expect(next).toHaveBeenCalled();
    });

    test('attaches req.user with email and calls next on success', () => {
      const req = { __mockAuth: { err: null, user: 'test@example.com' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(req.user).toBe('test@example.com');
      expect(next).toHaveBeenCalled();
    });

    test('attaches req.user with numeric ID and calls next on success', () => {
      const req = { __mockAuth: { err: null, user: '12345' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(req.user).toBe('12345');
      expect(next).toHaveBeenCalled();
    });

    test('attaches req.user with UUID and calls next on success', () => {
      const req = { __mockAuth: { err: null, user: '550e8400-e29b-41d4-a716-446655440000' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(req.user).toBe('550e8400-e29b-41d4-a716-446655440000');
      expect(next).toHaveBeenCalled();
    });

    test('attaches req.user with special characters and calls next on success', () => {
      const req = { __mockAuth: { err: null, user: 'user-with-special-chars!@#$%^&*()' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(req.user).toBe('user-with-special-chars!@#$%^&*()');
      expect(next).toHaveBeenCalled();
    });

    test('attaches req.user with unicode characters and calls next on success', () => {
      const req = { __mockAuth: { err: null, user: 'user世界🌍🚀' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(req.user).toBe('user世界🌍🚀');
      expect(next).toHaveBeenCalled();
    });
  });

  describe('Edge cases', () => {
    test('handles missing __mockAuth property', () => {
      const req = {};
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    test('handles __mockAuth with only err property', () => {
      const req = { __mockAuth: { err: new Error('test error') } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(next).not.toHaveBeenCalled();
    });

    test('handles __mockAuth with only user property', () => {
      const req = { __mockAuth: { user: 'testuser' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(req.user).toBe('testuser');
      expect(next).toHaveBeenCalled();
    });

    test('handles __mockAuth with empty object', () => {
      const req = { __mockAuth: {} };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    test('handles __mockAuth with null values', () => {
      const req = { __mockAuth: { err: null, user: null } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Strategy parameter', () => {
    test('works with http strategy', () => {
      const req = { __mockAuth: { err: null, user: 'user1@email.com' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('http');
      mw(req, res, next);

      expect(req.user).toBe('user1@email.com');
      expect(next).toHaveBeenCalled();
    });

    test('works with bearer strategy', () => {
      const req = { __mockAuth: { err: null, user: 'user2@email.com' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('bearer');
      mw(req, res, next);

      expect(req.user).toBe('user2@email.com');
      expect(next).toHaveBeenCalled();
    });

    test('works with custom strategy name', () => {
      const req = { __mockAuth: { err: null, user: 'user3@email.com' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('custom-strategy');
      mw(req, res, next);

      expect(req.user).toBe('user3@email.com');
      expect(next).toHaveBeenCalled();
    });

    test('works with empty string strategy', () => {
      const req = { __mockAuth: { err: null, user: 'user4@email.com' } };
      const res = makeRes();
      const next = jest.fn();

      const mw = authMiddleware('');
      mw(req, res, next);

      expect(req.user).toBe('user4@email.com');
      expect(next).toHaveBeenCalled();
    });
  });
});
