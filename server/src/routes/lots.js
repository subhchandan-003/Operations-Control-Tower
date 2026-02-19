const router = require('express').Router();
const Lot = require('../models/Lot');
const InventoryEvent = require('../models/InventoryEvent');
const AuditEvent = require('../models/AuditEvent');
const { auth, authorize } = require('../middleware/auth');

// GET /api/lots
router.get('/', auth, async (req, res) => {
  try {
    const { hubId, status, grade, riskLevel, payoutStatus, page = 1, limit = 50, search } = req.query;
    const query = {};
    if (hubId) query.hubId = hubId;
    if (status) query.status = status;
    if (grade) query.grade = grade;
    if (riskLevel) query['shelfLife.riskLevel'] = riskLevel;
    if (payoutStatus) query.payoutStatus = payoutStatus;
    if (search) {
      query.$or = [
        { lotId: { $regex: search, $options: 'i' } },
        { farmerName: { $regex: search, $options: 'i' } },
        { commodity: { $regex: search, $options: 'i' } }
      ];
    }

    const lots = await Lot.find(query)
      .populate('hubId', 'name code')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Lot.countDocuments(query);
    res.json({ success: true, data: lots, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/lots/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const lot = await Lot.findById(req.params.id)
      .populate('hubId', 'name code')
      .populate('gradedBy', 'name')
      .populate('intake.receivedBy', 'name')
      .populate('dispatch.dispatchedBy', 'name');
    
    if (!lot) return res.status(404).json({ success: false, message: 'Lot not found' });

    // Get history
    const history = await InventoryEvent.find({ lotId: lot._id })
      .populate('performedBy', 'name')
      .sort({ timestamp: -1 });

    res.json({ success: true, data: { ...lot.toObject(), history } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/lots
router.post('/', auth, async (req, res) => {
  try {
    const lot = await Lot.create(req.body);
    
    await InventoryEvent.create({
      lotId: lot._id,
      hubId: lot.hubId,
      eventType: 'intake',
      quantity: lot.quantity,
      performedBy: req.user._id,
      notes: 'Lot created'
    });

    res.status(201).json({ success: true, data: lot });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/lots/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const before = await Lot.findById(req.params.id);
    if (!before) return res.status(404).json({ success: false, message: 'Lot not found' });

    const lot = await Lot.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    // Create audit event for important changes
    if (before.grade !== lot.grade || before.status !== lot.status) {
      await AuditEvent.create({
        action: 'lot_updated',
        entity: 'Lot',
        entityId: lot._id,
        userId: req.user._id,
        userName: req.user.name,
        hubId: lot.hubId,
        changes: { before: { grade: before.grade, status: before.status }, after: { grade: lot.grade, status: lot.status } }
      });
    }

    res.json({ success: true, data: lot });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/lots/:id/grade-override
router.put('/:id/grade-override', auth, authorize('admin', 'ops_lead', 'quality_manager'), async (req, res) => {
  try {
    const { newGrade, reason } = req.body;
    const lot = await Lot.findById(req.params.id);
    if (!lot) return res.status(404).json({ success: false, message: 'Lot not found' });

    const previousGrade = lot.grade;
    lot.grade = newGrade;
    lot.gradeOverride = {
      previousGrade,
      newGrade,
      reason,
      overriddenBy: req.user._id,
      overriddenAt: new Date()
    };
    await lot.save();

    await AuditEvent.create({
      action: 'grade_override',
      entity: 'Lot',
      entityId: lot._id,
      userId: req.user._id,
      userName: req.user.name,
      hubId: lot.hubId,
      changes: { before: { grade: previousGrade }, after: { grade: newGrade } },
      metadata: { reason }
    });

    res.json({ success: true, data: lot });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
