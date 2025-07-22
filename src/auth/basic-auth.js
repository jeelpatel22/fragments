const auth = require('http-auth');
const passport = require('passport');
const authPassport = require('http-auth-passport');
const logger = require('../logger');

if (!process.env.HTPASSWD_FILE) {
  throw new Error('missing expected env var: HTPASSWD_FILE');
}

logger.info('Using HTTP Basic Auth for auth');

module.exports.strategy = () =>
  authPassport(
    auth.basic({
      file: process.env.HTPASSWD_FILE,
    }),
    (username, callback) => {
      logger.debug({ username }, 'Authenticated via Basic Auth');
      return callback(null, username); // send plain string
    }
  );

module.exports.authenticate = () => passport.authenticate('http', { session: false });
