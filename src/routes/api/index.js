const express = require('express');
const { authenticate } = require('../../auth');
const router = express.Router();


// Routes
router.get('/health', require('./health'));
router.get('/fragments', require('./get'));
router.get('/fragments/:id/info', authenticate(), require('./get-id-info'));
router.get('/fragments/:id', authenticate(), require('./get-id-info')); // ✅ Correct way
router.get('/fragments/:id.:ext', authenticate(), require('./get-id-ext'));
router.post('/fragments', authenticate(), require('./post'));
router.post('/fragments', require('./post'));
console.log("Registered routes: /v1/fragments, /v1/fragments/:id");

module.exports = router;
