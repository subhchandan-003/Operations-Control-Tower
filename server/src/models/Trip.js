const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  tripId: { type: String, required: true, unique: true },
  hubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
  driverId: String,
  driverName: String,
  driverPhone: String,
  vehicleNumber: { type: String, required: true },
  vehicleType: { type: String, enum: ['reefer', 'insulated', 'open', 'mini_truck'], default: 'reefer' },
  reeferStatus: { type: String, enum: ['active', 'off', 'malfunction', 'na'], default: 'na' },
  route: {
    origin: { hubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub' }, name: String },
    destination: { name: String, address: String, coordinates: { lat: Number, lng: Number } },
    estimatedDistance: Number,
    estimatedDuration: Number,
    waypoints: [{ name: String, coordinates: { lat: Number, lng: Number } }]
  },
  lots: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lot' }],
  manifestId: String,
  totalWeight: Number,
  totalCrates: Number,
  status: {
    type: String,
    enum: ['scheduled', 'loading', 'in_transit', 'at_destination', 'unloading', 'completed', 'delayed', 'cancelled'],
    default: 'scheduled'
  },
  plannedDeparture: Date,
  actualDeparture: Date,
  plannedArrival: Date,
  actualArrival: Date,
  currentLocation: { lat: Number, lng: Number, updatedAt: Date },
  temperatureLog: [{
    temp: Number,
    timestamp: Date,
    isExcursion: Boolean
  }],
  delays: [{
    reason: String,
    duration: Number,
    reportedAt: Date,
    location: { lat: Number, lng: Number }
  }],
  handoverProof: {
    otpCode: String,
    otpVerified: Boolean,
    photos: [String],
    signature: String,
    receiverName: String,
    receivedAt: Date,
    condition: String,
    notes: String
  },
  buyerId: String,
  buyerName: String,
  slaTarget: Number,
  slaStatus: { type: String, enum: ['on_track', 'at_risk', 'breached'], default: 'on_track' },
  notes: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true
});

tripSchema.index({ hubId: 1, createdAt: -1 });
tripSchema.index({ status: 1, hubId: 1 });
tripSchema.index({ plannedDeparture: 1 });
tripSchema.index({ tripId: 1 });

module.exports = mongoose.model('Trip', tripSchema);
