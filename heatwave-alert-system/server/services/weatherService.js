/**
 * Weather Service — OpenWeatherMap API
 * Endpoints used: /weather (current) + /forecast (5-day)
 * Free tier API: https://openweathermap.org/api
 */

const axios = require('axios');

const BASE = 'https://api.openweathermap.org/data/2.5';
const getKey = () => process.env.OPENWEATHER_API_KEY;

/**
 * Fetch current weather by city name
 */
const getWeatherByCity = async (city) => {
  const key = getKey();
  if (!key || key === 'your_openweather_key_here') {
    return getMockWeather(city);
  }

  try {
    const { data } = await axios.get(`${BASE}/weather`, {
      params: { q: city, appid: key, units: 'metric' },
      timeout: 8000,
    });
    return parseWeatherData(data);
  } catch (err) {
    if (err.response?.status === 404) throw new Error(`City "${city}" not found.`);
    if (err.response?.status === 401) throw new Error('Invalid OpenWeatherMap API key.');
    throw new Error('Weather service unavailable. Try again later.');
  }
};

/**
 * Fetch weather by GPS coordinates
 */
const getWeatherByCoords = async (lat, lon) => {
  const key = getKey();
  if (!key || key === 'your_openweather_key_here') {
    return getMockWeather('Current Location');
  }

  try {
    const [weatherRes, uvRes] = await Promise.all([
      axios.get(`${BASE}/weather`, {
        params: { lat, lon, appid: key, units: 'metric' },
        timeout: 8000,
      }),
      // UV index from One Call API (free tier supports this)
      axios.get(`https://api.openweathermap.org/data/3.0/onecall`, {
        params: { lat, lon, appid: key, exclude: 'minutely,hourly,daily,alerts' },
        timeout: 8000,
      }).catch(() => ({ data: { current: { uvi: 0 } } })),
    ]);

    const parsed = parseWeatherData(weatherRes.data);
    parsed.uvIndex = uvRes.data?.current?.uvi || 0;
    return parsed;
  } catch (err) {
    if (err.response?.status === 401) throw new Error('Invalid OpenWeatherMap API key.');
    throw new Error('Could not fetch weather for your location.');
  }
};

/**
 * 5-day forecast by coords
 */
const getForecastByCoords = async (lat, lon) => {
  const key = getKey();
  if (!key || key === 'your_openweather_key_here') {
    return getMockForecast();
  }

  try {
    const { data } = await axios.get(`${BASE}/forecast`, {
      params: { lat, lon, appid: key, units: 'metric', cnt: 40 },
      timeout: 8000,
    });

    // Group by day and get daily max
    const days = {};
    data.list.forEach(item => {
      const date = item.dt_txt.split(' ')[0];
      if (!days[date]) days[date] = [];
      days[date].push(item);
    });

    return Object.entries(days).slice(0, 5).map(([date, items]) => {
      const maxTemp = Math.max(...items.map(i => i.main.temp_max));
      const maxHumidity = Math.max(...items.map(i => i.main.humidity));
      const desc = items[Math.floor(items.length / 2)].weather[0].description;
      return { date, maxTemp: Math.round(maxTemp), maxHumidity: Math.round(maxHumidity), description: desc };
    });
  } catch (err) {
    return getMockForecast();
  }
};

const parseWeatherData = (data) => ({
  city:         data.name,
  country:      data.sys.country,
  temperature:  Math.round(data.main.temp),
  feelsLike:    Math.round(data.main.feels_like),
  humidity:     data.main.humidity,
  description:  data.weather[0].description,
  icon:         data.weather[0].icon,
  windSpeed:    Math.round(data.wind.speed * 3.6), // m/s → km/h
  windDeg:      data.wind.deg,
  uvIndex:      0, // filled separately from One Call
  pressure:     data.main.pressure,
  visibility:   data.visibility ? Math.round(data.visibility / 1000) : null,
  lat:          data.coord.lat,
  lon:          data.coord.lon,
  sunrise:      data.sys.sunrise,
  sunset:       data.sys.sunset,
  timezone:     data.timezone,
  fetchedAt:    new Date().toISOString(),
});

// Mock data when no API key is set — for demo/development
const getMockWeather = (city) => ({
  city, country: 'IN',
  temperature: 38, feelsLike: 43, humidity: 72,
  description: 'hazy sunshine', icon: '01d',
  windSpeed: 12, windDeg: 180,
  uvIndex: 8, pressure: 1008, visibility: 7,
  lat: 11.01, lon: 77.01,
  sunrise: 1700000000, sunset: 1700043200,
  timezone: 19800,
  mock: true,
  fetchedAt: new Date().toISOString(),
});

const getMockForecast = () =>
  ['2025-06-01','2025-06-02','2025-06-03','2025-06-04','2025-06-05'].map((date, i) => ({
    date,
    maxTemp: 36 + i,
    maxHumidity: 65 + i * 2,
    description: i % 2 === 0 ? 'sunny' : 'partly cloudy',
  }));

module.exports = { getWeatherByCity, getWeatherByCoords, getForecastByCoords };
