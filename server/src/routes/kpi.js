const router = require('express').Router();
const KpiSnapshot = require('../models/KpiSnapshot');
const { auth } = require('../middleware/auth');

// GET /api/kpi/latest
router.get('/latest', auth, async (req, res) => {
  try {
    const { hubId, period = 'daily' } = req.query;
    const query = { period };
    if (hubId) query.hubId = hubId;

    const snapshot = await KpiSnapshot.findOne(query).sort({ date: -1 });
    res.json({ success: true, data: snapshot });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/kpi/trend
router.get('/trend', auth, async (req, res) => {
  try {
    const { hubId, period = 'daily', days = 30, metric } = req.query;
    const query = {
      period,
      date: { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) }
    };
    if (hubId) query.hubId = hubId;

    const snapshots = await KpiSnapshot.find(query).sort({ date: 1 });

    if (metric) {
      const trend = snapshots.map(s => ({
        date: s.date,
        value: s.metrics[metric] || 0
      }));
      return res.json({ success: true, data: trend });
    }

    res.json({ success: true, data: snapshots });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/kpi/network
router.get('/network', auth, async (req, res) => {
  try {
    const latestSnapshots = await KpiSnapshot.aggregate([
      { $match: { period: 'daily' } },
      { $sort: { date: -1 } },
      {
        $group: {
          _id: '$hubId',
          latestDate: { $first: '$date' },
          metrics: { $first: '$metrics' }
        }
      }
    ]);

    // Aggregate network-level KPIs
    const networkKpi = latestSnapshots.reduce((acc, s) => {
      Object.keys(s.metrics).forEach(key => {
        if (!acc[key]) acc[key] = { sum: 0, count: 0 };
        acc[key].sum += s.metrics[key];
        acc[key].count += 1;
      });
      return acc;
    }, {});

    const averages = {};
    Object.entries(networkKpi).forEach(([key, val]) => {
      averages[key] = val.count > 0 ? Number((val.sum / val.count).toFixed(2)) : 0;
    });

    res.json({ success: true, data: { hubs: latestSnapshots, network: averages } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
