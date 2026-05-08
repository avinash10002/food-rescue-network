const express = require('express');
const User = require('../models/User');
const Donation = require('../models/Donation');
const Delivery = require('../models/Delivery');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.use(protect, restrictTo('admin'));

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalDonations, totalDeliveries, activeDonations] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Donation.countDocuments(),
      Delivery.countDocuments({ status: 'delivered' }),
      Donation.countDocuments({ status: 'available' }),
    ]);

    const mealsDelivered = await Delivery.aggregate([
      { $match: { status: 'delivered' } },
      { $lookup: { from: 'donations', localField: 'donation', foreignField: '_id', as: 'don' } },
      { $unwind: '$don' },
      { $group: { _id: null, total: { $sum: '$don.quantity' } } },
    ]);

    const weeklyDonations = await Donation.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 86400000) } } },
      { $group: { _id: { $dayOfWeek: '$createdAt' }, count: { $sum: 1 } } },
      { $sort: { '_id': 1 } },
    ]);

    const byCategory = await Donation.aggregate([
      { $group: { _id: '$foodType', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers, totalDonations, activeDonations,
        totalDeliveries,
        mealsDelivered: mealsDelivered[0]?.total || 0,
        carbonSaved: Math.round((mealsDelivered[0]?.total || 0) * 0.5),
      },
      weeklyDonations, byCategory,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await User.countDocuments(filter);
    res.json({ success: true, users, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/admin/users/:id/ban
router.put('/users/:id/ban', async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id,
      { isBanned: true, banReason: reason }, { new: true });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/admin/users/:id/unban
router.put('/users/:id/unban', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id,
      { isBanned: false, banReason: '' }, { new: true });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/donations
router.get('/donations', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const donations = await Donation.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('donor', 'name email');
    const total = await Donation.countDocuments(filter);
    res.json({ success: true, donations, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
