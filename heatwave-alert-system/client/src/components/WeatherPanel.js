import React, { useState } from 'react';
import { getWeatherCity, getWeatherCoords, autoRiskFromWeather } from '../utils/api';
import useGPS from '../hooks/useGPS';

const WindDir = ({ deg }) => {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return <span>{dirs[Math.round(deg / 45) % 8]}</span>;
};

const WeatherPanel = ({ onAutoRisk }) => {
  const [city, setCity]         = useState('');
  const [weather, setWeather]   = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const { coords, loading: gpsLoading, error: gpsError, getLocation } = useGPS();

  const search = async () => {
    if (!city.trim()) return;
    setLoading(true); setError(''); setWeather(null);
    try {
      const res = await getWeatherCity(city);
      setWeather(res.data.data);
    } catch (e) {
      setError(e.response?.data?.error || 'City not found');
    } finally { setLoading(false); }
  };

  const detectGPS = async () => {
    getLocation();
  };

  // When GPS coords change, fetch weather
  React.useEffect(() => {
    if (!coords) return;
    setLoading(true); setError('');
    getWeatherCoords(coords.lat, coords.lon)
      .then(r => { setWeather(r.data.data.weather); setForecast(r.data.data.forecast || []); })
      .catch(e => setError(e.response?.data?.error || 'GPS weather failed'))
      .finally(() => setLoading(false));
  }, [coords]);

  const handleAutoRisk = async () => {
    if (!coords) { alert('Detect your location first'); return; }
    setLoading(true);
    try {
      const res = await autoRiskGPS({ 
        lat: coords.lat, 
        lon: coords.lon, 
        age: 30, 
        activity: 'moderate' 
      });      onAutoRisk(res.data.data);
    } catch (e) {
      setError(e.response?.data?.error || 'Auto-risk failed');
    } finally { setLoading(false); }
  };

  const wIcon = (icon) => icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : null;

  return (
    <div className="weather-wrap">
      {/* Search bar */}
      <div className="glass-card search-card">
        <p className="card-title">🌍 Live Weather Data</p>
        <div className="weather-search-row">
          <input
            className="finput"
            placeholder="Search city... (e.g. Mumbai, Chennai, Delhi)"
            value={city}
            onChange={e => setCity(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && search()}
            style={{ flex: 1 }}
          />
          <button className="btn-weather-search" onClick={search} disabled={loading}>
            {loading ? <span className="spin" /> : '🔍 Search'}
          </button>
          <button className="btn-gps" onClick={detectGPS} disabled={gpsLoading} title="Auto-detect location">
            {gpsLoading ? <span className="spin" /> : '📍 GPS'}
          </button>
        </div>
        {(error || gpsError) && <div className="err" style={{marginTop:12}}>{error || gpsError}</div>}
        {coords && (
          <div className="gps-badge">
            📍 GPS: {coords.lat.toFixed(4)}, {coords.lon.toFixed(4)}
            &nbsp;· Accuracy ±{Math.round(coords.accuracy)}m
          </div>
        )}
      </div>

      {/* Weather card */}
      {weather && (
        <>
          <div className="glass-card weather-main-card">
            <div className="weather-header">
              <div>
                <div className="weather-city">{weather.city}{weather.country ? `, ${weather.country}` : ''}</div>
                <div className="weather-desc" style={{textTransform:'capitalize'}}>{weather.description}</div>
                {weather.mock && <div className="mock-badge">📌 Demo Data (add API key for live)</div>}
              </div>
              {weather.icon && <img src={wIcon(weather.icon)} alt="" className="weather-icon-img" />}
            </div>

            <div className="weather-grid">
              <div className="wstat">
                <span className="wstat-icon">🌡</span>
                <span className="wstat-val">{weather.temperature}°C</span>
                <span className="wstat-lbl">Temperature</span>
              </div>
              <div className="wstat">
                <span className="wstat-icon">🤔</span>
                <span className="wstat-val">{weather.feelsLike}°C</span>
                <span className="wstat-lbl">Feels Like</span>
              </div>
              <div className="wstat">
                <span className="wstat-icon">💧</span>
                <span className="wstat-val">{weather.humidity}%</span>
                <span className="wstat-lbl">Humidity</span>
              </div>
              <div className="wstat">
                <span className="wstat-icon">💨</span>
                <span className="wstat-val">{weather.windSpeed} <span style={{fontSize:'0.6rem'}}>km/h</span></span>
                <span className="wstat-lbl">Wind {weather.windDeg !== undefined && <WindDir deg={weather.windDeg} />}</span>
              </div>
              <div className="wstat">
                <span className="wstat-icon">☀️</span>
                <span className="wstat-val">{weather.uvIndex ?? '—'}</span>
                <span className="wstat-lbl">UV Index</span>
              </div>
              <div className="wstat">
                <span className="wstat-icon">👁</span>
                <span className="wstat-val">{weather.visibility ?? '—'}<span style={{fontSize:'0.6rem'}}>{weather.visibility ? ' km' : ''}</span></span>
                <span className="wstat-lbl">Visibility</span>
              </div>
            </div>

            {coords && (
              <button className="btn-calc" style={{marginTop:20}} onClick={handleAutoRisk} disabled={loading}>
                {loading ? <><span className="spin"/>Analyzing...</> : '⚡ Auto-Calculate Risk from GPS Weather'}
              </button>
            )}
          </div>

          {/* 5-day forecast */}
          {forecast.length > 0 && (
            <div className="glass-card forecast-card">
              <p className="card-title">📅 5-Day Forecast</p>
              <div className="forecast-row">
                {forecast.map((day, i) => (
                  <div key={i} className="forecast-day">
                    <div className="fday-date">{new Date(day.date).toLocaleDateString('en',{weekday:'short', month:'short', day:'numeric'})}</div>
                    <div className="fday-temp">{day.maxTemp}°</div>
                    <div className="fday-humidity">💧 {day.maxHumidity}%</div>
                    <div className="fday-desc">{day.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {!weather && !loading && (
        <div className="glass-card" style={{padding:48, textAlign:'center'}}>
          <div style={{fontSize:'3rem', marginBottom:16}}>🌤</div>
          <div style={{color:'var(--text-secondary)', fontSize:'0.9rem'}}>
            Search a city or use GPS to get live weather data and auto-calculate your heat risk.
          </div>
        </div>
      )}
    </div>
  );
};

export default WeatherPanel;
