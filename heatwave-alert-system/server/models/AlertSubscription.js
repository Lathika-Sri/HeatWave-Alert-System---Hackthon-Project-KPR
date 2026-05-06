const mongoose = require('mongoose');

const alertSubscriptionSchema = new mongoose.Schema({
  phone:       { type: String, required: true },
  name:        { type: String, default: 'User' },
  age:         { type: Number, default: 30 },
  activity:    { type: String, default: 'moderate' },
  lat:         { type: Number },
  lon:         { type: Number },
  city:        { type: String },
  active:      { type: Boolean, default: true },
  alertLevel:  { type: String, default: 'High' }, // alert when risk >= this level
  lastAlertSent: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('AlertSubscription', alertSubscriptionSchema);
