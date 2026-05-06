const express = require('express');
const router  = express.Router();
const { sendAlertHandler, subscribeHandler, unsubscribeHandler, getSubscriptionsHandler } = require('../controllers/smsController');

router.post('/sms/send',          sendAlertHandler);
router.post('/sms/subscribe',     subscribeHandler);
router.post('/sms/unsubscribe',   unsubscribeHandler);
router.get('/sms/subscriptions',  getSubscriptionsHandler);

module.exports = router;
