const mongoose = require('mongoose');

const ObservationSchema = new mongoose.Schema({
  objectName: { type: String, required: true },
  objectType: { type: String, required: true, default: 'Other' },
  constellation: { type: String },
  observedAt: { type: Date, default: Date.now },
  locationName: { type: String },
  equipment: { type: String },
  seeing: { type: mongoose.Schema.Types.Mixed, default: 'good' },
  bortleScale: { type: Number, default: 5 },
  photoUrl: { type: String },
  notes: { type: String },
  rating: { type: Number, default: 3 }
});

ObservationSchema.index({ observedAt: -1 });

module.exports = mongoose.model('Observation', ObservationSchema);
