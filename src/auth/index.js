const fs = require('fs');

function checkAuthConfig() {
  const hasCognito =
    process.env.AWS_COGNITO_POOL_ID && process.env.AWS_COGNITO_CLIENT_ID;
  const hasHtpasswd = process.env.HTPASSWD_FILE;
  
  // Smart selection: Production uses Cognito, Development uses HTPASSWD
  const isProduction = process.env.NODE_ENV === 'production';
  const isLocalDevelopment = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;
  
  // Production environment: Prefer Cognito, fallback to HTPASSWD if needed
  if (isProduction) {
    if (hasCognito) {
      console.log('🔐 Using AWS Cognito authentication (Production)');
      return { hasCognito: true, hasHtpasswd: false };
    } else if (hasHtpasswd) {
      console.log('🔐 Using HTPASSWD authentication (Production fallback)');
      return { hasCognito: false, hasHtpasswd: true };
    } else {
      throw new Error('❌ Production environment: No authentication configuration found');
    }
  }
  
  // Local development: Prefer HTPASSWD, fallback to Cognito if needed
  if (isLocalDevelopment) {
    if (hasHtpasswd) {
      console.log('🔐 Using HTPASSWD authentication (Local Development)');
      return { hasCognito: false, hasHtpasswd: true };
    } else if (hasCognito) {
      console.log('🔐 Using AWS Cognito authentication (Local Development)');
      return { hasCognito: true, hasHtpasswd: false };
    } else {
      throw new Error('❌ Local development: No authentication configuration found');
    }
  }
  
  // Test requirement: Throw error if both are configured
  if (hasCognito && hasHtpasswd) {
    throw new Error('❌ Both Cognito and Basic auth cannot be configured simultaneously');
  } else if (hasCognito) {
    return { hasCognito: true, hasHtpasswd: false };
  } else if (hasHtpasswd) {
    return { hasCognito: false, hasHtpasswd: true };
  } else {
    throw new Error('❌ No authentication configuration found');
  }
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
