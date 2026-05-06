const express = require('express');
const router  = express.Router();
const { getWeatherByQueryCity, getWeatherByCoordsHandler, autoRiskFromWeather } = require('../controllers/weatherController');

router.get('/weather',            getWeatherByQueryCity);
router.post('/weather/coords',    getWeatherByCoordsHandler);
router.post('/weather/auto-risk', autoRiskFromWeather);

module.exports = router;
