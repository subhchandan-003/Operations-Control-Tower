const router = require('express').Router();
const InventoryEvent = require('../models/InventoryEvent');
const Lot = require('../models/Lot');
const { auth } = require('../middleware/auth');

// GET /api/inventory/events
router.get('/events', auth, async (req, res) => {
  try {
    const { hubId, eventType, startDate, endDate, page = 1, limit = 50 } = req.query;
    const query = {};
    if (hubId) query.hubId = hubId;
    if (eventType) query.eventType = eventType;
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const events = await InventoryEvent.find(query)
      .populate('lotId', 'lotId commodity grade')
      .populate('performedBy', 'name')
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await InventoryEvent.countDocuments(query);
    res.json({ success: true, data: events, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/inventory/summary
router.get('/summary', auth, async (req, res) => {
  try {
    const { hubId } = req.query;
    const match = hubId ? { hubId: require('mongoose').Types.ObjectId.createFromHexString(hubId) } : {};

    const summary = await Lot.aggregate([
      { $match: { ...match, status: { $nin: ['dispatched', 'delivered', 'disposed'] } } },
      {
        $group: {
          _id: { hubId: '$hubId', grade: '$grade' },
          totalQuantity: { $sum: '$quantity' },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.hubId',
          grades: {
            $push: { grade: '$_id.grade', totalQuantity: '$totalQuantity', count: '$count' }
          },
          totalQuantity: { $sum: '$totalQuantity' },
          totalLots: { $sum: '$count' }
        }
      }
    ]);

    res.json({ success: true, data: summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
