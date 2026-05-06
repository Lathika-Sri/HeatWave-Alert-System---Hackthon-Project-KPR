/**
 * Background CRON Jobs
 * Runs automatic weather checks + SMS alerts for subscribers
 */

const cron = require('node-cron');
const AlertSubscription = require('../models/AlertSubscription');
const { getWeatherByCoords, getWeatherByCity } = require('./weatherService');
const { calculateRisk } = require('./riskCalculator');
const { sendSMS } = require('./smsService');

const LEVEL_ORDER = { Low: 0, Moderate: 1, High: 2, Danger: 3 };

const checkAndAlert = async (sub) => {
  try {
    let weather;
    if (sub.lat && sub.lon) {
      weather = await getWeatherByCoords(sub.lat, sub.lon);
    } else if (sub.city) {
      weather = await getWeatherByCity(sub.city);
    } else {
      return;
    }

    const result = calculateRisk({
      temperature: weather.temperature,
      humidity: weather.humidity,
      age: sub.age || 30,
      activity: sub.activity || 'moderate',
      windSpeed: weather.windSpeed || 0,
      uvIndex: weather.uvIndex || 0,
    });

    const shouldAlert =
      LEVEL_ORDER[result.level] >= LEVEL_ORDER[sub.alertLevel || 'High'];

    // Cooldown: don't re-alert within 3 hours
    const now = new Date();
    const lastAlert = sub.lastAlertSent;
    const cooldownOk = !lastAlert || (now - new Date(lastAlert)) > 3 * 60 * 60 * 1000;

    if (shouldAlert && cooldownOk) {
      await sendSMS({
        to: sub.phone,
        name: sub.name,
        level: result.level,
        score: result.score,
        city: weather.city || sub.city || 'Your area',
        recommendations: result.recommendations,
      });
      await AlertSubscription.findByIdAndUpdate(sub._id, { lastAlertSent: now });
      console.log(`[CRON] 📱 Alert sent to ${sub.phone} — ${result.level} risk`);
    }
  } catch (err) {
    console.error(`[CRON] Error checking sub ${sub._id}:`, err.message);
  }
};

// Run every 30 minutes
cron.schedule('*/30 * * * *', async () => {
  console.log('[CRON] Running scheduled weather + alert check...');
  try {
    const subs = await AlertSubscription.find({ active: true });
    await Promise.all(subs.map(checkAndAlert));
    console.log(`[CRON] ✅ Checked ${subs.length} subscriptions`);
  } catch (err) {
    console.error('[CRON] Error:', err.message);
  }
});

console.log('⏰ CRON service started — checking alerts every 30 minutes');
