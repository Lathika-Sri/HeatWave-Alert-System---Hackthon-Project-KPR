import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 12000 });

export const calculateRisk   = (data)         => api.post('/calculate-risk', data);
export const autoRiskGPS     = (data)         => api.post('/weather/auto-risk', data);
export const getWeatherCity  = (city)         => api.get(`/weather?city=${encodeURIComponent(city)}`);
export const getWeatherCoords= (lat, lon)     => api.post('/weather/coords', { lat, lon });
export const sendSMSAlert    = (data)         => api.post('/sms/send', data);
export const subscribeSMS    = (data)         => api.post('/sms/subscribe', data);
export const unsubscribeSMS  = (data)         => api.post('/sms/unsubscribe', data);
export const getSubscriptions= ()             => api.get('/sms/subscriptions');
export const aiPredict       = (data)         => api.post('/ai/predict', data);
export const aiStats         = ()             => api.get('/ai/stats');
export const getHistory      = ()             => api.get('/history');

export default api;
