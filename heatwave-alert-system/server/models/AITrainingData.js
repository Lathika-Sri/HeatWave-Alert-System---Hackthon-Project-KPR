const mongoose = require('mongoose');

// Stores historical records used to improve AI predictions
const aiTrainingDataSchema = new mongoose.Schema({
  temperature:   Number,
  humidity:      Number,
  age:           Number,
  activity:      String,
  heatIndex:     Number,
  feelsLike:     Number,
  windSpeed:     Number,
  uvIndex:       Number,
  ruleScore:     Number,   // score from rule engine
  actualLevel:   String,   // confirmed risk level
  season:        String,   // 'summer' | 'winter' | 'monsoon' | 'spring'
  timeOfDay:     String,   // 'morning' | 'afternoon' | 'evening' | 'night'
}, { timestamps: true });

module.exports = mongoose.model('AITrainingData', aiTrainingDataSchema);
