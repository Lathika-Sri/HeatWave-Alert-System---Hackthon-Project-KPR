const { calculateRisk } = require('../services/riskCalculator');
const { predict }       = require('../services/aiService');
const RiskRecord        = require('../models/RiskRecord');

const calculateRiskHandler = async (req, res) => {
  try {
    const { temperature, humidity, age, activity, windSpeed, uvIndex, lat, lon, city, source } = req.body;

    if (temperature === undefined || humidity === undefined || age === undefined || !activity) {
      return res.status(400).json({ error: 'Required: temperature, humidity, age, activity' });
    }
    if (temperature < -10 || temperature > 60)
      return res.status(400).json({ error: 'Temperature: –10°C to 60°C' });
    if (humidity < 0 || humidity > 100)
      return res.status(400).json({ error: 'Humidity: 0–100%' });
    if (age < 1 || age > 120)
      return res.status(400).json({ error: 'Age: 1–120' });
    if (!['resting','light','moderate','intense'].includes(activity))
      return res.status(400).json({ error: 'Activity: resting | light | moderate | intense' });

    // Rule-based risk
    const result = calculateRisk({ temperature, humidity, age, activity,
      windSpeed: windSpeed || 0, uvIndex: uvIndex || 0 });

    // AI prediction (runs in parallel, non-blocking)
    let aiPrediction = null;
    try {
      aiPrediction = await predict({ temperature, humidity, age, activity,
        windSpeed: windSpeed || 0, uvIndex: uvIndex || 0 });
    } catch { /* AI is optional */ }

    // Save to MongoDB
    try {
      await RiskRecord.create({
        ...result,
        aiPrediction: aiPrediction ? {
          predictedLevel: aiPrediction.predictedLevel,
          confidence:     aiPrediction.confidence,
          heatIndex:      aiPrediction.wbgt,
          feelsLike:      result.feelsLike,
        } : null,
        inputs: { temperature, humidity, age, activity, lat, lon, location: city },
        source: source || 'manual',
      });
    } catch { /* silent */ }

    return res.status(200).json({ success: true, data: { ...result, aiPrediction } });
  } catch (err) {
    return res.status(500).json({ error: 'Internal error', details: err.message });
  }
};

const getHistoryHandler = async (req, res) => {
  try {
    const records = await RiskRecord.find().sort({ createdAt: -1 }).limit(50);
    return res.status(200).json({ success: true, data: records });
  } catch {
    return res.status(500).json({ error: 'DB not connected' });
  }
};

module.exports = { calculateRiskHandler, getHistoryHandler };
