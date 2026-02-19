const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema({
  zoneId: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['cold_room', 'dry_storage', 'staging', 'loading_dock', 'processing'], required: true },
  capacity: { type: Number, required: true },
  currentLoad: { type: Number, default: 0 },
  temperatureRange: { min: Number, max: Number },
  humidityRange: { min: Number, max: Number },
  sensors: [{
    sensorId: String,
    type: { type: String, enum: ['temperature', 'humidity', 'door', 'power'] },
    status: { type: String, enum: ['online', 'offline', 'warning'], default: 'online' },
    lastReading: Number,
    lastReadingAt: Date
  }]
}, { _id: false });

const hubSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true },
  location: {
    address: String,
    city: String,
    state: String,
    pincode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  type: { type: String, enum: ['collection', 'distribution', 'processing', 'cold_storage'], default: 'collection' },
  status: { type: String, enum: ['active', 'inactive', 'maintenance'], default: 'active' },
  zones: [zoneSchema],
  totalCapacity: { type: Number, default: 0 },
  currentUtilization: { type: Number, default: 0 },
  operatingHours: { open: String, close: String },
  supervisorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  contactPhone: String,
  metrics: {
    inboundToday: { type: Number, default: 0 },
    dispatchBacklog: { type: Number, default: 0 },
    openExceptions: { type: Number, default: 0 },
    avgProcessingTime: { type: Number, default: 0 },
    coldRoomHealth: { type: String, enum: ['good', 'warning', 'critical'], default: 'good' }
  },
  lastSyncAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

hubSchema.index({ code: 1 });
hubSchema.index({ status: 1 });
hubSchema.index({ 'location.coordinates': '2dsphere' });

module.exports = mongoose.model('Hub', hubSchema);
