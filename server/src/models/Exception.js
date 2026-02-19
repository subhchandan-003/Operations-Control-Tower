const mongoose = require('mongoose');

const exceptionSchema = new mongoose.Schema({
  exceptionId: { type: String, required: true, unique: true },
  type: {
    type: String,
    required: true,
    enum: [
      'temperature_excursion',
      'door_opened_too_long',
      'inventory_mismatch',
      'vehicle_delayed',
      'buyer_rejection',
      'quality_override_spike',
      'capacity_overload',
      'shelf_life_risk',
      'sensor_offline',
      'dispatch_sla_breach',
      'payout_blocked',
      'compliance_gap',
      'manual'
    ]
  },
  title: { type: String, required: true },
  description: String,
  severity: {
    type: String,
    required: true,
    enum: ['critical', 'high', 'medium', 'low'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['open', 'assigned', 'in_progress', 'pending_review', 'resolved', 'escalated', 'closed'],
    default: 'open'
  },
  hubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
  relatedLots: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lot' }],
  relatedTrips: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Trip' }],
  relatedZone: String,
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedAt: Date,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  source: { type: String, enum: ['auto', 'manual'], default: 'auto' },
  sla: {
    targetMinutes: { type: Number, default: 60 },
    deadline: Date,
    breached: { type: Boolean, default: false },
    breachedAt: Date
  },
  rootCause: String,
  rootCauseSuggestions: [String],
  resolutionCode: {
    type: String,
    enum: [
      'corrective_action_taken',
      'false_alarm',
      'escalated_externally',
      'lot_disposed',
      'lot_regraded',
      'vehicle_replaced',
      'buyer_notified',
      'maintenance_scheduled',
      'sop_updated',
      'other'
    ]
  },
  resolutionNotes: String,
  resolvedAt: Date,
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  evidence: [{
    type: { type: String, enum: ['photo', 'document', 'temperature_graph', 'handover_proof', 'grading_record'] },
    url: String,
    description: String,
    addedAt: { type: Date, default: Date.now },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  actions: [{
    action: String,
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    performedAt: { type: Date, default: Date.now },
    notes: String
  }],
  comments: [{
    text: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }],
  escalationLevel: { type: Number, default: 0 },
  tags: [String]
}, {
  timestamps: true
});

exceptionSchema.index({ hubId: 1, createdAt: -1 });
exceptionSchema.index({ status: 1, hubId: 1 });
exceptionSchema.index({ severity: 1 });
exceptionSchema.index({ 'sla.deadline': 1 });
exceptionSchema.index({ owner: 1, status: 1 });
exceptionSchema.index({ type: 1 });

module.exports = mongoose.model('Exception', exceptionSchema);
