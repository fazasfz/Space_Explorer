const mongoose = require('mongoose');

const DailyCacheSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  date: { type: String, required: true },
  payload: { type: mongoose.Schema.Types.Mixed, required: true },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DailyCache', DailyCacheSchema);

