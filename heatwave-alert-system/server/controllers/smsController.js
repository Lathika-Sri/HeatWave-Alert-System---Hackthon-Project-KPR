const { sendSMS }            = require('../services/smsService');
const { calculateRisk }      = require('../services/riskCalculator');
const AlertSubscription      = require('../models/AlertSubscription');
const { getWeatherByCoords, getWeatherByCity } = require('../services/weatherService');

// POST /api/sms/send  — one-time SMS alert
const sendAlertHandler = async (req, res) => {
  try {
    const { phone, name, temperature, humidity, age, activity, city } = req.body;
    if (!phone) return res.status(400).json({ error: 'phone is required' });

    const result = calculateRisk({ temperature: temperature || 38, humidity: humidity || 70,
      age: age || 30, activity: activity || 'moderate' });

    const smsResult = await sendSMS({
      to: phone, name: name || 'User',
      level: result.level, score: result.score,
      city: city || 'Your area', recommendations: result.recommendations,
    });

    return res.json({ success: true, data: smsResult });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// POST /api/sms/subscribe
const subscribeHandler = async (req, res) => {
  try {
    const { phone, name, age, activity, lat, lon, city, alertLevel } = req.body;
    if (!phone) return res.status(400).json({ error: 'phone is required' });

    // Upsert by phone
    const sub = await AlertSubscription.findOneAndUpdate(
      { phone },
      { phone, name: name || 'User', age: age || 30, activity: activity || 'moderate',
        lat, lon, city, alertLevel: alertLevel || 'High', active: true },
      { upsert: true, new: true }
    );

    // Send welcome SMS
    try {
      await sendSMS({
        to: phone, name: name || 'User',
        level: 'Moderate', score: 0,
        city: city || 'your area',
        recommendations: ['You are now subscribed to HeatGuard alerts!',
          'You will receive SMS alerts when heat risk reaches ' + (alertLevel || 'High') + ' level.'],
      });
    } catch { /* welcome sms is optional */ }

    return res.json({ success: true, message: 'Subscribed to SMS alerts', data: sub });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// DELETE /api/sms/unsubscribe  { phone }
const unsubscribeHandler = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: 'phone required' });
    await AlertSubscription.findOneAndUpdate({ phone }, { active: false });
    return res.json({ success: true, message: 'Unsubscribed successfully' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// GET /api/sms/subscriptions
const getSubscriptionsHandler = async (req, res) => {
  try {
    const subs = await AlertSubscription.find({ active: true }).sort({ createdAt: -1 });
    return res.json({ success: true, data: subs });
  } catch (err) {
    return res.status(500).json({ error: 'DB not connected' });
  }
};

module.exports = { sendAlertHandler, subscribeHandler, unsubscribeHandler, getSubscriptionsHandler };
