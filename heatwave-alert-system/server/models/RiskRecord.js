const mongoose = require('mongoose');

const riskRecordSchema = new mongoose.Schema({
  score:          { type: Number, required: true },
  level:          { type: String, required: true },
  label:          { type: String },
  color:          { type: String },
  recommendations:{ type: [String] },
  aiPrediction:   {
    predictedLevel: String,
    confidence: Number,
    heatIndex: Number,
    feelsLike: Number,
  },
  inputs: {
    temperature:  Number,
    humidity:     Number,
    age:          Number,
    activity:     String,
    location:     String,
    lat:          Number,
    lon:          Number,
  },
  weatherData: {
    description:  String,
    windSpeed:    Number,
    uvIndex:      Number,
    feelsLike:    Number,
    city:         String,
  },
  source: { type: String, default: 'manual' }, // 'manual' | 'gps' | 'weather-api'
}, { timestamps: true });

module.exports = mongoose.model('RiskRecord', riskRecordSchema);
