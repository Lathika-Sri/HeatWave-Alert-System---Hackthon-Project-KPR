const { predict }      = require('../services/aiService');
const AITrainingData   = require('../models/AITrainingData');

// POST /api/ai/predict
const predictHandler = async (req, res) => {
  try {
    const { temperature, humidity, age, activity, windSpeed, uvIndex } = req.body;
    if (!temperature || !humidity || !age || !activity)
      return res.status(400).json({ error: 'Required: temperature, humidity, age, activity' });

    const result = await predict({ temperature, humidity, age, activity,
      windSpeed: windSpeed || 0, uvIndex: uvIndex || 0 });

    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// GET /api/ai/stats  — model statistics
const statsHandler = async (req, res) => {
  try {
    const total = await AITrainingData.countDocuments();
    const byLevel = await AITrainingData.aggregate([
      { $group: { _id: '$actualLevel', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const bySeason = await AITrainingData.aggregate([
      { $group: { _id: '$season', count: { $sum: 1 } } },
    ]);
    const avgScore = await AITrainingData.aggregate([
      { $group: { _id: null, avg: { $avg: '$ruleScore' } } },
    ]);

    return res.json({
      success: true,
      data: {
        totalRecords: total,
        byLevel,
        bySeason,
        avgRiskScore: avgScore[0]?.avg ? parseFloat(avgScore[0].avg.toFixed(1)) : null,
        modelVersion: 'HeatGuard Ensemble v2',
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch {
    return res.json({ success: true, data: { totalRecords: 0, byLevel: [], bySeason: [], modelVersion: 'HeatGuard Ensemble v2' } });
  }
};

module.exports = { predictHandler, statsHandler };
