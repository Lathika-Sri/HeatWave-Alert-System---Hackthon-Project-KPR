const { getWeatherByCity, getWeatherByCoords, getForecastByCoords } = require('../services/weatherService');
const { calculateRisk } = require('../services/riskCalculator');

// GET /api/weather?city=Chennai
const getWeatherByQueryCity = async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) return res.status(400).json({ error: 'city query param required' });
    const weather = await getWeatherByCity(city);
    return res.json({ success: true, data: weather });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// POST /api/weather/coords  { lat, lon }
const getWeatherByCoordsHandler = async (req, res) => {
  try {
    const { lat, lon } = req.body;
    if (!lat || !lon) return res.status(400).json({ error: 'lat and lon required' });
    const [weather, forecast] = await Promise.all([
      getWeatherByCoords(lat, lon),
      getForecastByCoords(lat, lon),
    ]);
    return res.json({ success: true, data: { weather, forecast } });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// POST /api/weather/auto-risk  { lat, lon, age, activity }
// Auto-calculates risk from GPS + live weather
const autoRiskFromWeather = async (req, res) => {
  try {
    const { lat, lon, age = 30, activity = 'moderate' } = req.body;
    if (!lat || !lon) return res.status(400).json({ error: 'lat and lon required' });

    const weather  = await getWeatherByCoords(lat, lon);
    const forecast = await getForecastByCoords(lat, lon);
    const result   = calculateRisk({
      temperature: weather.temperature,
      humidity:    weather.humidity,
      age, activity,
      windSpeed:   weather.windSpeed || 0,
      uvIndex:     weather.uvIndex || 0,
    });

    return res.json({
      success: true,
      data: {
        ...result,
        weather,
        forecast,
        autoDetected: true,
        location: `${weather.city}, ${weather.country}`,
      },
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

module.exports = { getWeatherByQueryCity, getWeatherByCoordsHandler, autoRiskFromWeather };
