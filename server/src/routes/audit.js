const router = require('express').Router();
const AuditEvent = require('../models/AuditEvent');
const { auth, authorize } = require('../middleware/auth');

// GET /api/audit
router.get('/', auth, authorize('admin', 'ops_lead'), async (req, res) => {
  try {
    const { entity, entityId, userId, hubId, action, page = 1, limit = 50 } = req.query;
    const query = {};
    if (entity) query.entity = entity;
    if (entityId) query.entityId = entityId;
    if (userId) query.userId = userId;
    if (hubId) query.hubId = hubId;
    if (action) query.action = action;

    const events = await AuditEvent.find(query)
      .populate('userId', 'name email')
      .populate('hubId', 'name code')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await AuditEvent.countDocuments(query);
    res.json({ success: true, data: events, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
