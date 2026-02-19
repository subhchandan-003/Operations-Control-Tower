const router = require('express').Router();
const Lot = require('../models/Lot');
const Exception = require('../models/Exception');
const { auth } = require('../middleware/auth');

// GET /api/finance/overview
router.get('/overview', auth, async (req, res) => {
  try {
    const { hubId } = req.query;
    const match = {};
    if (hubId) match.hubId = require('mongoose').Types.ObjectId.createFromHexString(hubId);

    // Payout status breakdown
    const payoutStatus = await Lot.aggregate([
      { $match: match },
      { $group: { 
        _id: '$payoutStatus', 
        count: { $sum: 1 }, 
        totalAmount: { $sum: { $ifNull: ['$payoutAmount', 0] } }
      }},
      { $sort: { _id: 1 } }
    ]);

    // Lots awaiting delivery confirmation
    const awaitingDelivery = await Lot.countDocuments({ ...match, status: 'dispatched', payoutStatus: 'pending' });
    
    // Lots eligible for settlement
    const eligibleSettlement = await Lot.countDocuments({ ...match, status: 'delivered', payoutStatus: 'eligible' });
    
    // Payout blocking exceptions
    const blockingExceptions = await Exception.find({
      ...(hubId ? { hubId } : {}),
      type: 'payout_blocked',
      status: { $nin: ['closed', 'resolved'] }
    }).populate('hubId', 'name code').populate('relatedLots', 'lotId farmerName payoutAmount').limit(20);

    // Hub-wise payout summary
    const hubPayouts = await Lot.aggregate([
      { $match: { payoutStatus: { $in: ['eligible', 'processing', 'completed'] } } },
      {
        $group: {
          _id: '$hubId',
          eligible: { $sum: { $cond: [{ $eq: ['$payoutStatus', 'eligible'] }, '$payoutAmount', 0] } },
          processing: { $sum: { $cond: [{ $eq: ['$payoutStatus', 'processing'] }, '$payoutAmount', 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$payoutStatus', 'completed'] }, '$payoutAmount', 0] } },
          totalLots: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        payoutStatus,
        awaitingDelivery,
        eligibleSettlement,
        blockingExceptions,
        hubPayouts,
        totalDisputed: await Lot.countDocuments({ ...match, payoutStatus: 'disputed' })
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/finance/reconciliation
router.get('/reconciliation', auth, async (req, res) => {
  try {
    const { hubId, startDate, endDate } = req.query;
    const match = {};
    if (hubId) match.hubId = require('mongoose').Types.ObjectId.createFromHexString(hubId);
    if (startDate || endDate) {
      match.createdAt = {};
      if (startDate) match.createdAt.$gte = new Date(startDate);
      if (endDate) match.createdAt.$lte = new Date(endDate);
    }

    const reconciliation = await Lot.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalOrdered: { $sum: '$quantity' },
          totalDelivered: { 
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, '$quantity', 0] } 
          },
          totalPaid: { 
            $sum: { $cond: [{ $eq: ['$payoutStatus', 'completed'] }, '$payoutAmount', 0] } 
          },
          totalPending: { 
            $sum: { $cond: [{ $in: ['$payoutStatus', ['pending', 'eligible', 'processing']] }, '$payoutAmount', 0] } 
          },
          totalBlocked: { 
            $sum: { $cond: [{ $in: ['$payoutStatus', ['disputed', 'blocked']] }, '$payoutAmount', 0] } 
          }
        }
      }
    ]);

    res.json({ success: true, data: reconciliation[0] || {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
