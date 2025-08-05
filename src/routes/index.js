const express = require('express');
const { version, author } = require('../../package.json');
const { createSuccessResponse } = require('../response');
const { authenticate } = require('../auth'); // ✅ ADD THIS

const router = express.Router();

router.get('/', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.status(200).json(
    createSuccessResponse({
      author,
      githubUrl: 'https://github.com/jeelpatel22/fragments',
      version,
    })
  );
});

// Add a public health check endpoint for load balancer
router.get('/health', (req, res) => {
  res.status(200).json(
    createSuccessResponse({
      health: 'ok',
      timestamp: new Date().toISOString(),
    })
  );
});

// ✅ PROTECT this route with authentication
router.use('/v1', authenticate(), require('./api'));

module.exports = router;
