const express = require('express');
const Delivery = require('../models/Delivery');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/users/volunteers — list all available volunteers (NGO/admin view)
router.get('/volunteers', protect, async (req, res) => {
  try {
    const { available } = req.query;
    const filter = { role: 'volunteer', isActive: true, isBanned: false };
    if (available === 'true') filter.availability = true;
    if (available === 'false') filter.availability = false;

    const volunteers = await User.find(filter)
      .select('name avatar phone vehicleType availability impactScore totalDeliveries location')
      .sort({ availability: -1, impactScore: -1 })
      .limit(50);

    res.json({ success: true, volunteers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/users/leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const { role = 'donor', limit = 10 } = req.query;
    const users = await User.find({ role, isActive: true, isBanned: false })
      .sort({ impactScore: -1 })
      .limit(parseInt(limit))
      .select('name avatar impactScore totalDonations totalDeliveries badges mealsServed');
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/users/:id/profile
router.get('/:id/profile', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -refreshToken -fcmToken -pushSubscription');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/users/availability — Volunteer toggle
router.put('/availability', protect, async (req, res) => {
  try {
    if (req.user.role !== 'volunteer' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only volunteers can update availability.' });
    }

    if (req.body.available) {
      const activeDelivery = await Delivery.exists({
        volunteer: req.user._id,
        status: { $in: ['pending', 'accepted', 'en_route_pickup', 'picked_up', 'en_route_delivery'] },
      });

      if (activeDelivery) {
        return res.status(409).json({
          error: 'Finish your current assigned delivery before going available again.',
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { availability: req.body.available },
      { new: true }
    );
    res.json({ success: true, availability: user.availability });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
