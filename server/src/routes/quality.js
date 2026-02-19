const router = require('express').Router();
const Lot = require('../models/Lot');
const Exception = require('../models/Exception');
const { auth } = require('../middleware/auth');

// GET /api/quality/overview
router.get('/overview', auth, async (req, res) => {
  try {
    const { hubId, startDate, endDate } = req.query;
    const match = {};
    if (hubId) match.hubId = require('mongoose').Types.ObjectId.createFromHexString(hubId);
    if (startDate || endDate) {
      match.createdAt = {};
      if (startDate) match.createdAt.$gte = new Date(startDate);
      if (endDate) match.createdAt.$lte = new Date(endDate);
    }

    // Grade distribution
    const gradeDistribution = await Lot.aggregate([
      { $match: { ...match, grade: { $ne: 'pending' } } },
      { $group: { _id: '$grade', count: { $sum: 1 }, totalQty: { $sum: '$quantity' } } },
      { $sort: { _id: 1 } }
    ]);

    // Override rates
    const overrides = await Lot.aggregate([
      { $match: { ...match, 'gradeOverride.overriddenAt': { $exists: true } } },
      { $group: { _id: '$hubId', overrideCount: { $sum: 1 } } }
    ]);

    const totalGraded = await Lot.countDocuments({ ...match, grade: { $ne: 'pending' } });
    const totalOverrides = overrides.reduce((sum, o) => sum + o.overrideCount, 0);

    // Rejection hotspots
    const rejections = await Lot.aggregate([
      { $match: { ...match, 'handover.condition': 'rejected' } },
      { $group: { _id: { hubId: '$hubId', commodity: '$commodity' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Quality exceptions
    const qualityExceptions = await Exception.find({
      ...(hubId ? { hubId } : {}),
      type: { $in: ['buyer_rejection', 'quality_override_spike'] },
      status: { $nin: ['closed', 'resolved'] }
    }).populate('hubId', 'name code').sort({ createdAt: -1 }).limit(20);

    res.json({
      success: true,
      data: {
        gradeDistribution,
        overrideRate: totalGraded > 0 ? (totalOverrides / totalGraded * 100).toFixed(1) : 0,
        totalOverrides,
        totalGraded,
        rejectionHotspots: rejections,
        qualityExceptions
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/quality/compliance
router.get('/compliance', auth, async (req, res) => {
  try {
    const { hubId } = req.query;
    const match = {};
    if (hubId) match.hubId = require('mongoose').Types.ObjectId.createFromHexString(hubId);

    // Compliance gap exceptions
    const complianceGaps = await Exception.find({
      ...(hubId ? { hubId } : {}),
      type: 'compliance_gap',
      status: { $nin: ['closed', 'resolved'] }
    }).populate('hubId', 'name code').sort({ severity: 1 });

    // Documentation completeness
    const lotsWithDocs = await Lot.countDocuments({ ...match, 'documents.0': { $exists: true } });
    const totalLots = await Lot.countDocuments(match);

    res.json({
      success: true,
      data: {
        complianceGaps,
        documentationRate: totalLots > 0 ? (lotsWithDocs / totalLots * 100).toFixed(1) : 0,
        totalLots,
        lotsWithDocs
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
