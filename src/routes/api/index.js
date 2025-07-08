const express = require('express');
const router = express.Router();
// Import and use /v1/health route
router.get('/health', require('./health'));
router.get('/fragments', require('./get'));

module.exports = router;
