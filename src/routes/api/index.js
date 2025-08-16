const express = require('express');
const { authenticate } = require('../../auth');
const router = express.Router();

// Routes
router.get('/health', require('./health'));
router.get('/fragments', authenticate(), require('./get'));

// Handle extensions first - this will catch requests like /fragments/123.html
router.get('/fragments/:id.:ext', authenticate(), require('./get-id-ext'));

// Handle info requests
router.get('/fragments/:id/info', authenticate(), require('./get-id-info'));

// Handle regular fragment requests - this must come last
// Temporarily disabled to fix server crash
// router.get('/fragments/:id', authenticate(), require('./get-id'));
router.get('/fragments/:id', authenticate(), require('./get-id-info'));

router.put('/fragments/:id', authenticate(), require('./put'));
router.delete('/fragments/:id', authenticate(), require('./delete'));
router.post('/fragments', authenticate(), require('./post'));

module.exports = router;
