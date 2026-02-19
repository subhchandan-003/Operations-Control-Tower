const mongoose = require('mongoose');

const kpiSnapshotSchema = new mongoose.Schema({
  hubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub' },
  period: { type: String, enum: ['hourly', 'daily', 'weekly'], default: 'daily' },
  date: { type: Date, required: true },
  metrics: {
    dispatchSla: { type: Number, default: 0 },
    avgIntakeToDispatch: { type: Number, default: 0 },
    tempExcursions: { type: Number, default: 0 },
    rejectionRate: { type: Number, default: 0 },
    totalIntake: { type: Number, default: 0 },
    totalDispatched: { type: Number, default: 0 },
    totalExceptions: { type: Number, default: 0 },
    exceptionsResolved: { type: Number, default: 0 },
    avgResolutionTime: { type: Number, default: 0 },
    capacityUtilization: { type: Number, default: 0 },
    payoutVisibility: { type: Number, default: 0 },
    gradeAPercentage: { type: Number, default: 0 },
    overrideRate: { type: Number, default: 0 },
    complianceScore: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

kpiSnapshotSchema.index({ hubId: 1, date: -1 });
kpiSnapshotSchema.index({ period: 1, date: -1 });

module.exports = mongoose.model('KpiSnapshot', kpiSnapshotSchema);
