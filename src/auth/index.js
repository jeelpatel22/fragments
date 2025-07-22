const fs = require('fs');

function checkAuthConfig() {
  const hasCognito =
    process.env.AWS_COGNITO_POOL_ID && process.env.AWS_COGNITO_CLIENT_ID;
  const hasHtpasswd = process.env.HTPASSWD_FILE;

  if (hasCognito && hasHtpasswd) {
    throw new Error('❌ Environment contains configuration for both AWS Cognito and HTTP Basic Auth. Only one is allowed.');
  }
  if (!hasCognito && !hasHtpasswd) {
    throw new Error('❌ Missing environment variables: No authorization configuration found');
  }
  return { hasCognito, hasHtpasswd };
}

const { hasCognito, hasHtpasswd } = checkAuthConfig();

if (hasCognito) {
  module.exports = require('./cognito');
} else {
  if (!fs.existsSync(process.env.HTPASSWD_FILE)) {
    throw new Error(`❌ HTPASSWD_FILE not found at: ${process.env.HTPASSWD_FILE}`);
  }
  module.exports = require('./basic-auth');
}
