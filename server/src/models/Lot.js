const mongoose = require('mongoose');

const lotSchema = new mongoose.Schema({
  lotId: { type: String, required: true, unique: true },
  hubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true, index: true },
  farmerId: { type: String, required: true },
  farmerName: { type: String, required: true },
  commodity: { type: String, required: true },
  variety: String,
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'kg' },
  grade: { type: String, enum: ['A', 'B', 'C', 'rejected', 'pending'], default: 'pending' },
  gradedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  gradedAt: Date,
  gradeOverride: {
    previousGrade: String,
    newGrade: String,
    reason: String,
    overriddenBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    overriddenAt: Date
  },
  status: {
    type: String,
    enum: ['intake', 'grading', 'stored', 'allocated', 'dispatched', 'delivered', 'rejected', 'disposed'],
    default: 'intake'
  },
  storageZone: String,
  buyerAllocation: {
    buyerId: String,
    buyerName: String,
    orderId: String,
    allocatedAt: Date
  },
  shelfLife: {
    estimatedDays: Number,
    expiresAt: Date,
    riskLevel: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'low' }
  },
  temperatureExposure: {
    totalExcursions: { type: Number, default: 0 },
    maxTemp: Number,
    minTemp: Number,
    avgTemp: Number,
    lastExcursionAt: Date
  },
  intake: {
    receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    receivedAt: Date,
    vehicleNumber: String,
    photos: [String],
    weight: Number,
    moistureContent: Number,
    notes: String
  },
  dispatch: {
    tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
    manifestId: String,
    dispatchedAt: Date,
    dispatchedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  handover: {
    deliveredAt: Date,
    receivedBy: String,
    otpVerified: Boolean,
    signature: String,
    photos: [String],
    condition: { type: String, enum: ['good', 'acceptable', 'damaged', 'rejected'] }
  },
  documents: [{
    type: { type: String },
    name: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  payoutStatus: {
    type: String,
    enum: ['pending', 'eligible', 'processing', 'completed', 'disputed', 'blocked'],
    default: 'pending'
  },
  payoutAmount: Number,
  tags: [String]
}, {
  timestamps: true
});

lotSchema.index({ hubId: 1, createdAt: -1 });
lotSchema.index({ status: 1, hubId: 1 });
lotSchema.index({ lotId: 1 });
lotSchema.index({ 'shelfLife.riskLevel': 1 });
lotSchema.index({ payoutStatus: 1 });

module.exports = mongoose.model('Lot', lotSchema);
