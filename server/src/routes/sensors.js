const router = require('express').Router();
const SensorReading = require('../models/SensorReading');
const { auth } = require('../middleware/auth');

// GET /api/sensors/readings
router.get('/readings', auth, async (req, res) => {
  try {
    const { hubId, zoneId, metric, hours = 24 } = req.query;
    const query = {};
    if (hubId) query.hubId = hubId;
    if (zoneId) query.zoneId = zoneId;
    if (metric) query.metric = metric;
    query.timestamp = { $gte: new Date(Date.now() - hours * 60 * 60 * 1000) };

    const readings = await SensorReading.find(query).sort({ timestamp: -1 }).limit(1000);
    res.json({ success: true, data: readings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/sensors/latest
router.get('/latest', auth, async (req, res) => {
  try {
    const { hubId } = req.query;
    const match = {};
    if (hubId) match.hubId = require('mongoose').Types.ObjectId.createFromHexString(hubId);

    const latest = await SensorReading.aggregate([
      { $match: match },
      { $sort: { timestamp: -1 } },
      {
        $group: {
          _id: { hubId: '$hubId', zoneId: '$zoneId', metric: '$metric' },
          value: { $first: '$value' },
          timestamp: { $first: '$timestamp' },
          isExcursion: { $first: '$isExcursion' }
        }
      }
    ]);

    res.json({ success: true, data: latest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/sensors/ingest - IoT data ingestion
router.post('/ingest', async (req, res) => {
  try {
    const readings = Array.isArray(req.body) ? req.body : [req.body];
    const result = await SensorReading.insertMany(readings);
    res.status(201).json({ success: true, count: result.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
