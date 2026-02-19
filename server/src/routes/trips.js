const router = require('express').Router();
const Trip = require('../models/Trip');
const Lot = require('../models/Lot');
const AuditEvent = require('../models/AuditEvent');
const { auth, authorize } = require('../middleware/auth');

// GET /api/trips
router.get('/', auth, async (req, res) => {
  try {
    const { hubId, status, date, page = 1, limit = 50 } = req.query;
    const query = {};
    if (hubId) query.hubId = hubId;
    if (status) query.status = status;
    if (date) {
      const d = new Date(date);
      query.plannedDeparture = {
        $gte: new Date(d.setHours(0, 0, 0, 0)),
        $lte: new Date(d.setHours(23, 59, 59, 999))
      };
    }

    const trips = await Trip.find(query)
      .populate('hubId', 'name code')
      .populate('lots', 'lotId commodity quantity grade')
      .sort({ plannedDeparture: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Trip.countDocuments(query);
    res.json({ success: true, data: trips, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/trips/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('hubId', 'name code')
      .populate('lots')
      .populate('createdBy', 'name');
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    res.json({ success: true, data: trip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/trips
router.post('/', auth, authorize('admin', 'ops_lead', 'dispatcher'), async (req, res) => {
  try {
    const trip = await Trip.create({ ...req.body, createdBy: req.user._id });

    // Update lot statuses
    if (req.body.lots && req.body.lots.length > 0) {
      await Lot.updateMany(
        { _id: { $in: req.body.lots } },
        { status: 'allocated', 'dispatch.tripId': trip._id }
      );
    }

    res.status(201).json({ success: true, data: trip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/trips/:id/status
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });

    const previousStatus = trip.status;
    trip.status = status;

    if (status === 'in_transit' && !trip.actualDeparture) {
      trip.actualDeparture = new Date();
    }
    if (status === 'completed' || status === 'at_destination') {
      trip.actualArrival = new Date();
    }

    await trip.save();

    // Update lot statuses
    if (status === 'in_transit') {
      await Lot.updateMany({ _id: { $in: trip.lots } }, { status: 'dispatched' });
    }
    if (status === 'completed') {
      await Lot.updateMany({ _id: { $in: trip.lots } }, { status: 'delivered' });
    }

    await AuditEvent.create({
      action: 'trip_status_change',
      entity: 'Trip',
      entityId: trip._id,
      userId: req.user._id,
      userName: req.user.name,
      hubId: trip.hubId,
      changes: { before: { status: previousStatus }, after: { status } },
      metadata: { notes }
    });

    res.json({ success: true, data: trip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
