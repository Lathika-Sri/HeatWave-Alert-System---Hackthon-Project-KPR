const express = require('express');
const router  = express.Router();
const { calculateRiskHandler, getHistoryHandler } = require('../controllers/riskController');

router.post('/calculate-risk', calculateRiskHandler);
router.get('/history',         getHistoryHandler);

module.exports = router;
