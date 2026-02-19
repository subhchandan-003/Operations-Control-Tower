const router = require('express').Router();
const Exception = require('../models/Exception');
const AuditEvent = require('../models/AuditEvent');
const { auth, authorize } = require('../middleware/auth');

// GET /api/exceptions
router.get('/', auth, async (req, res) => {
  try {
    const { hubId, status, severity, type, owner, page = 1, limit = 50 } = req.query;
    const query = {};
    if (hubId) query.hubId = hubId;
    if (status) query.status = status;
    if (severity) query.severity = severity;
    if (type) query.type = type;
    if (owner) query.owner = owner;

    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    
    const exceptions = await Exception.find(query)
      .populate('hubId', 'name code')
      .populate('owner', 'name email')
      .populate('relatedLots', 'lotId commodity grade')
      .populate('relatedTrips', 'tripId status')
      .sort({ severity: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Sort by custom severity order
    exceptions.sort((a, b) => (severityOrder[a.severity] || 3) - (severityOrder[b.severity] || 3));

    const total = await Exception.countDocuments(query);
    
    const stats = await Exception.aggregate([
      { $match: query.hubId ? { hubId: require('mongoose').Types.ObjectId.createFromHexString(query.hubId) } : {} },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({ success: true, data: exceptions, stats, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/exceptions/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const exception = await Exception.findById(req.params.id)
      .populate('hubId', 'name code')
      .populate('owner', 'name email phone')
      .populate('relatedLots')
      .populate('relatedTrips')
      .populate('createdBy', 'name')
      .populate('resolvedBy', 'name')
      .populate('comments.author', 'name')
      .populate('actions.performedBy', 'name');
    
    if (!exception) return res.status(404).json({ success: false, message: 'Exception not found' });
    res.json({ success: true, data: exception });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/exceptions
router.post('/', auth, async (req, res) => {
  try {
    const slaMinutes = {
      critical: 30,
      high: 60,
      medium: 120,
      low: 480
    };

    const data = {
      ...req.body,
      createdBy: req.user._id,
      source: 'manual',
      sla: {
        targetMinutes: slaMinutes[req.body.severity] || 60,
        deadline: new Date(Date.now() + (slaMinutes[req.body.severity] || 60) * 60 * 1000)
      }
    };

    const exception = await Exception.create(data);
    
    const io = req.app.get('io');
    if (io) {
      io.to(`hub-${exception.hubId}`).emit('new-exception', exception);
      io.emit('exception-created', { hubId: exception.hubId, severity: exception.severity });
    }

    res.status(201).json({ success: true, data: exception });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/exceptions/:id/assign
router.put('/:id/assign', auth, async (req, res) => {
  try {
    const { ownerId } = req.body;
    const exception = await Exception.findByIdAndUpdate(
      req.params.id,
      { owner: ownerId, assignedAt: new Date(), status: 'assigned' },
      { new: true }
    ).populate('owner', 'name email');

    if (!exception) return res.status(404).json({ success: false, message: 'Exception not found' });

    await AuditEvent.create({
      action: 'exception_assigned',
      entity: 'Exception',
      entityId: exception._id,
      userId: req.user._id,
      userName: req.user.name,
      hubId: exception.hubId,
      changes: { after: { owner: ownerId } }
    });

    res.json({ success: true, data: exception });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/exceptions/:id/resolve
router.put('/:id/resolve', auth, async (req, res) => {
  try {
    const { resolutionCode, resolutionNotes, rootCause } = req.body;
    const exception = await Exception.findByIdAndUpdate(
      req.params.id,
      {
        status: 'resolved',
        resolutionCode,
        resolutionNotes,
        rootCause,
        resolvedAt: new Date(),
        resolvedBy: req.user._id
      },
      { new: true }
    );

    if (!exception) return res.status(404).json({ success: false, message: 'Exception not found' });

    await AuditEvent.create({
      action: 'exception_resolved',
      entity: 'Exception',
      entityId: exception._id,
      userId: req.user._id,
      userName: req.user.name,
      hubId: exception.hubId,
      changes: { after: { status: 'resolved', resolutionCode } }
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`hub-${exception.hubId}`).emit('exception-resolved', exception);
    }

    res.json({ success: true, data: exception });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/exceptions/:id/comment
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const exception = await Exception.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { text: req.body.text, author: req.user._id } } },
      { new: true }
    ).populate('comments.author', 'name');

    if (!exception) return res.status(404).json({ success: false, message: 'Exception not found' });
    res.json({ success: true, data: exception });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/exceptions/:id/action
router.post('/:id/action', auth, async (req, res) => {
  try {
    const { action, notes } = req.body;
    const exception = await Exception.findByIdAndUpdate(
      req.params.id,
      {
        $push: { actions: { action, performedBy: req.user._id, notes } },
        status: 'in_progress'
      },
      { new: true }
    ).populate('actions.performedBy', 'name');

    if (!exception) return res.status(404).json({ success: false, message: 'Exception not found' });
    res.json({ success: true, data: exception });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
