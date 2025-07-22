const passport = require('passport');
const { createErrorResponse } = require('../response');
const logger = require('../logger');

/**
 * Middleware to apply a given passport strategy and attach user to req.user
 * @param {'http' | 'bearer'} strategyName
 * @returns {Function}
 */
module.exports = (strategyName) => {
  return function (req, res, next) {
    passport.authenticate(strategyName, { session: false }, (err, user) => {
      if (err) {
        logger.warn({ err }, 'Authentication error');
        return res.status(500).json(createErrorResponse(500, 'Internal Server Error'));
      }

      if (!user) {
        return res.status(401).json(createErrorResponse(401, 'Unauthorized'));
      }

      // ✅ Normalize req.user for both Cognito and Basic
      if (typeof user === 'string') {
        req.user = user; // e.g., 'user1@email.com'
      } else if (user?.email) {
        req.user = user.email;
      } else {
        req.user = user;
      }

      logger.debug({ user: req.user }, '✅ Authenticated user attached to req.user');
      next();
    })(req, res, next);
  };
};
