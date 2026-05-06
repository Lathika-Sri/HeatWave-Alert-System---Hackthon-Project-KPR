const express = require('express');
const router  = express.Router();
const { predictHandler, statsHandler } = require('../controllers/aiController');

router.post('/ai/predict', predictHandler);
router.get('/ai/stats',    statsHandler);

module.exports = router;
