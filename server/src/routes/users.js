const router = require('express').Router();
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

// GET /api/users
router.get('/', auth, authorize('admin', 'ops_lead'), async (req, res) => {
  try {
    const { role, isActive, page = 1, limit = 50 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const users = await User.find(query)
      .populate('hubAccess', 'name code')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await User.countDocuments(query);
    res.json({ success: true, data: users, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/users/:id
router.put('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const { name, role, hubAccess, isActive, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, role, hubAccess, isActive, phone },
      { new: true, runValidators: true }
    ).populate('hubAccess', 'name code');

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/users/:id
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deactivated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
