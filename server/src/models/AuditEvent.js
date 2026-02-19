const mongoose = require('mongoose');

const auditEventSchema = new mongoose.Schema({
  action: { type: String, required: true },
  entity: { type: String, required: true },
  entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: String,
  hubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub' },
  changes: {
    before: mongoose.Schema.Types.Mixed,
    after: mongoose.Schema.Types.Mixed
  },
  metadata: mongoose.Schema.Types.Mixed,
  ipAddress: String,
  userAgent: String
}, {
  timestamps: true
});

auditEventSchema.index({ entity: 1, entityId: 1 });
auditEventSchema.index({ userId: 1, createdAt: -1 });
auditEventSchema.index({ hubId: 1, createdAt: -1 });
auditEventSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditEvent', auditEventSchema);
