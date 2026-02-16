const express = require('express');
const router = express.Router();
const { handleWebhook, testDb, createCheckoutSession } = require('../controllers/payments');

router.get('/test-db', testDb);
router.post('/webhook', handleWebhook);
router.post('/create-checkout-session', createCheckoutSession);

module.exports = router;