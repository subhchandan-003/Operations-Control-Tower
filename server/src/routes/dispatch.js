const router = require('express').Router();
const Trip = require('../models/Trip');
const Lot = require('../models/Lot');
const Hub = require('../models/Hub');
const { auth, authorize } = require('../middleware/auth');

// GET /api/dispatch/board - Dispatch board data
router.get('/board', auth, async (req, res) => {
  try {
    const { hubId, date } = req.query;
    const d = date ? new Date(date) : new Date();
    const startOfDay = new Date(d.setHours(0, 0, 0, 0));
    const endOfDay = new Date(d.setHours(23, 59, 59, 999));

    const query = {
      plannedDeparture: { $gte: startOfDay, $lte: endOfDay }
    };
    if (hubId) query.hubId = hubId;

    const trips = await Trip.find(query)
      .populate('hubId', 'name code')
      .populate('lots', 'lotId commodity quantity grade shelfLife')
      .sort({ plannedDeparture: 1 });

    // Get risk queue - lots that must move first
    const riskQuery = {
      status: { $in: ['stored', 'allocated'] },
      $or: [
        { 'shelfLife.riskLevel': { $in: ['high', 'critical'] } },
        { 'temperatureExposure.totalExcursions': { $gt: 0 } }
      ]
    };
    if (hubId) riskQuery.hubId = hubId;

    const riskLots = await Lot.find(riskQuery)
      .populate('hubId', 'name code')
      .sort({ 'shelfLife.expiresAt': 1 })
      .limit(20);

    // Hub readiness
    const hubs = hubId 
      ? await Hub.find({ _id: hubId })
      : await Hub.find({ isActive: true });

    const hubReadiness = hubs.map(hub => ({
      hubId: hub._id,
      name: hub.name,
      code: hub.code,
      dispatchBacklog: hub.metrics.dispatchBacklog,
      coldRoomHealth: hub.metrics.coldRoomHealth,
      capacity: hub.currentUtilization
    }));

    res.json({
      success: true,
      data: {
        trips,
        riskQueue: riskLots,
        hubReadiness,
        summary: {
          totalTrips: trips.length,
          scheduled: trips.filter(t => t.status === 'scheduled').length,
          loading: trips.filter(t => t.status === 'loading').length,
          inTransit: trips.filter(t => t.status === 'in_transit').length,
          completed: trips.filter(t => t.status === 'completed').length,
          delayed: trips.filter(t => t.status === 'delayed').length
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/dispatch/allocate - Allocate lots to a trip
router.post('/allocate', auth, authorize('admin', 'ops_lead', 'dispatcher'), async (req, res) => {
  try {
    const { tripId, lotIds } = req.body;
    const trip = await Trip.findById(tripId);
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });

    trip.lots = [...new Set([...trip.lots.map(l => l.toString()), ...lotIds])];
    
    const lots = await Lot.find({ _id: { $in: lotIds } });
    trip.totalWeight = lots.reduce((sum, l) => sum + (l.quantity || 0), 0);
    trip.totalCrates = lots.length;
    
    await trip.save();
    await Lot.updateMany({ _id: { $in: lotIds } }, { status: 'allocated', 'dispatch.tripId': trip._id });

    res.json({ success: true, data: trip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
