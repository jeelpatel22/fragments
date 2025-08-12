const express = require('express');
const { authenticate } = require('../../auth');
const router = express.Router();

// Routes
router.get('/health', require('./health'));
router.get('/fragments', authenticate(), require('./get'));
router.get('/fragments/:id/info', authenticate(), require('./get-id-info'));
router.get('/fragments/:id.:ext', authenticate(), require('./get-id-ext'));
router.put('/fragments/:id', authenticate(), require('./put'));
router.delete('/fragments/:id', authenticate(), require('./delete'));
router.get('/fragments/:id', authenticate(), require('./get-id-ext'));
router.post('/fragments', authenticate(), require('./post'));

module.exports = router;
