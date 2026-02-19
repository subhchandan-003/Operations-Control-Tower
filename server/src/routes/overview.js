const router = require('express').Router();
const Hub = require('../models/Hub');
const Lot = require('../models/Lot');
const Trip = require('../models/Trip');
const Exception = require('../models/Exception');
const KpiSnapshot = require('../models/KpiSnapshot');
const { auth } = require('../middleware/auth');

// GET /api/overview - Main dashboard data
router.get('/', auth, async (req, res) => {
  try {
    const { hubId } = req.query;
    const hubQuery = { isActive: true };
    if (hubId) hubQuery._id = hubId;
    if (req.user.role !== 'admin' && req.user.role !== 'ops_lead' && req.user.hubAccess.length > 0) {
      hubQuery._id = { $in: req.user.hubAccess };
    }

    // Hub status
    const hubs = await Hub.find(hubQuery).select('name code status location zones totalCapacity currentUtilization metrics lastSyncAt').sort({ name: 1 });

    // Today's date range
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));
    const hubIds = hubs.map(h => h._id);

    // Active exceptions
    const exceptions = await Exception.find({
      hubId: { $in: hubIds },
      status: { $nin: ['closed', 'resolved'] }
    })
      .populate('hubId', 'name code')
      .populate('owner', 'name')
      .populate('relatedLots', 'lotId')
      .sort({ severity: 1, createdAt: -1 })
      .limit(50);

    // Today's trips
    const trips = await Trip.find({
      hubId: { $in: hubIds },
      $or: [
        { plannedDeparture: { $gte: startOfDay, $lte: endOfDay } },
        { status: { $in: ['loading', 'in_transit', 'delayed'] } }
      ]
    }).populate('hubId', 'name code').sort({ plannedDeparture: 1 });

    // Today's KPIs
    const todayLots = await Lot.find({
      hubId: { $in: hubIds },
      createdAt: { $gte: startOfDay }
    });

    const dispatchedToday = await Lot.countDocuments({
      hubId: { $in: hubIds },
      'dispatch.dispatchedAt': { $gte: startOfDay },
      status: { $in: ['dispatched', 'delivered'] }
    });

    const tempExcursions = exceptions.filter(e => e.type === 'temperature_excursion').length;
    const rejectedToday = await Lot.countDocuments({
      hubId: { $in: hubIds },
      'handover.condition': 'rejected',
      updatedAt: { $gte: startOfDay }
    });

    const kpis = {
      totalHubs: hubs.length,
      activeHubs: hubs.filter(h => h.status === 'active').length,
      intakeToday: todayLots.length,
      dispatchedToday,
      openExceptions: exceptions.length,
      criticalExceptions: exceptions.filter(e => e.severity === 'critical').length,
      tripsInTransit: trips.filter(t => t.status === 'in_transit').length,
      tripsDelayed: trips.filter(t => t.status === 'delayed').length,
      tempExcursions,
      rejectedToday,
      dispatchSla: trips.length > 0 ? Math.round(trips.filter(t => t.slaStatus === 'on_track').length / trips.length * 100) : 100,
      totalTripsToday: trips.length
    };

    res.json({
      success: true,
      data: {
        hubs,
        exceptions,
        trips,
        kpis
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
