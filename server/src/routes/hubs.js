const router = require('express').Router();
const Hub = require('../models/Hub');
const Lot = require('../models/Lot');
const Exception = require('../models/Exception');
const Trip = require('../models/Trip');
const InventoryEvent = require('../models/InventoryEvent');
const { auth, authorize, hubAccess } = require('../middleware/auth');

// GET /api/hubs
router.get('/', auth, async (req, res) => {
  try {
    const query = { isActive: true };
    if (req.user.role !== 'admin' && req.user.role !== 'ops_lead' && req.user.hubAccess.length > 0) {
      query._id = { $in: req.user.hubAccess };
    }
    const hubs = await Hub.find(query).populate('supervisorId', 'name email').sort({ name: 1 });
    res.json({ success: true, data: hubs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/hubs/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const hub = await Hub.findById(req.params.id).populate('supervisorId', 'name email phone');
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    res.json({ success: true, data: hub });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/hubs
router.post('/', auth, authorize('admin', 'ops_lead'), async (req, res) => {
  try {
    const hub = await Hub.create(req.body);
    res.status(201).json({ success: true, data: hub });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/hubs/:id
router.put('/:id', auth, authorize('admin', 'ops_lead', 'hub_supervisor'), async (req, res) => {
  try {
    const hub = await Hub.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    res.json({ success: true, data: hub });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/hubs/:id/inventory
router.get('/:id/inventory', auth, async (req, res) => {
  try {
    const { grade, status, riskLevel, page = 1, limit = 50 } = req.query;
    const query = { hubId: req.params.id };
    if (grade) query.grade = grade;
    if (status) query.status = status;
    if (riskLevel) query['shelfLife.riskLevel'] = riskLevel;

    const lots = await Lot.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Lot.countDocuments(query);
    res.json({ success: true, data: lots, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/hubs/:id/exceptions
router.get('/:id/exceptions', auth, async (req, res) => {
  try {
    const exceptions = await Exception.find({ hubId: req.params.id, status: { $nin: ['closed', 'resolved'] } })
      .populate('owner', 'name')
      .sort({ severity: 1, createdAt: -1 })
      .limit(50);
    res.json({ success: true, data: exceptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/hubs/:id/timeline
router.get('/:id/timeline', auth, async (req, res) => {
  try {
    const events = await InventoryEvent.find({ hubId: req.params.id })
      .populate('lotId', 'lotId commodity')
      .populate('performedBy', 'name')
      .sort({ timestamp: -1 })
      .limit(100);
    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
