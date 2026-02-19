const mongoose = require('mongoose');

const sensorReadingSchema = new mongoose.Schema({
  hubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
  zoneId: { type: String, required: true },
  sensorId: { type: String, required: true },
  metric: { type: String, enum: ['temperature', 'humidity', 'door_status', 'power_status'], required: true },
  value: { type: Number, required: true },
  unit: String,
  isExcursion: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now, index: true }
}, {
  timestamps: false
});

sensorReadingSchema.index({ hubId: 1, zoneId: 1, timestamp: -1 });
sensorReadingSchema.index({ sensorId: 1, timestamp: -1 });
sensorReadingSchema.index({ timestamp: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 }); // TTL 90 days

module.exports = mongoose.model('SensorReading', sensorReadingSchema);
