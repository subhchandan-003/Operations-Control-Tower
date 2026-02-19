const mongoose = require('mongoose');

const inventoryEventSchema = new mongoose.Schema({
  lotId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lot', required: true },
  hubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
  eventType: {
    type: String,
    required: true,
    enum: ['intake', 'graded', 'stored', 'moved', 'allocated', 'dispatched', 'delivered', 'rejected', 'disposed', 'returned']
  },
  fromZone: String,
  toZone: String,
  quantity: Number,
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: String,
  metadata: mongoose.Schema.Types.Mixed,
  timestamp: { type: Date, default: Date.now }
}, {
  timestamps: true
});

inventoryEventSchema.index({ hubId: 1, timestamp: -1 });
inventoryEventSchema.index({ lotId: 1, timestamp: -1 });

module.exports = mongoose.model('InventoryEvent', inventoryEventSchema);
