const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Donation = require('../models/Donation');
const { protect, restrictTo, optionalAuth } = require('../middleware/auth');
const { upload, uploadMultipleToCloudinary } = require('../services/cloudinaryService');
const { sendNotification } = require('../services/socketService');
const { findMatchingNGOs, computeUrgencyScore, computeFreshnessScore } = require('../services/matchingService');
const User = require('../models/User');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/donations — List with filters + geo search
// ─────────────────────────────────────────────────────────────────────────────
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      lat, lng, radius = 20,
      status = 'available', foodType, search,
      page = 1, limit = 12, sort = 'urgency',
    } = req.query;

    const filter = {};
    if (status !== 'all') filter.status = status;
    if (foodType) filter.foodType = foodType;
    if (search) filter.$text = { $search: search };

    // Geo filter
    if (lat && lng) {
      filter['pickupLocation'] = {
        $nearSphere: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(radius) * 1000,
        },
      };
    }

    const sortMap = {
      urgency: { urgencyScore: -1 },
      newest: { createdAt: -1 },
      expiry: { expiresAt: 1 },
      quantity: { quantity: -1 },
    };

    const donations = await Donation.find(filter)
      .sort(sortMap[sort] || sortMap.urgency)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .populate('donor', 'name avatar impactScore')
      .lean();

    const total = await Donation.countDocuments(filter);

    res.json({
      success: true,
      donations,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// FIX #1: GET /api/donations/my/list MUST come before GET /api/donations/:id
// Otherwise Express matches "my" as the :id param and throws a CastError
// because "my" is not a valid MongoDB ObjectId.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/my/list', protect, async (req, res) => {
  try {
    // FIX #2: Correct filter per role.
    // Original code used { assignedNGO: req.user._id } for ALL non-donor roles,
    // which is wrong for volunteers — they need assignedVolunteer.
    let filter;
    if (req.user.role === 'donor') {
      filter = { donor: req.user._id };
    } else if (req.user.role === 'volunteer') {
      filter = { assignedVolunteer: req.user._id };
    } else {
      // ngo and admin
      filter = { assignedNGO: req.user._id };
    }

    const donations = await Donation.find(filter)
      .sort({ createdAt: -1 })
      .populate('donor', 'name avatar phone impactScore')
      .populate('assignedNGO', 'name orgName avatar phone location')
      .populate('assignedVolunteer', 'name avatar phone vehicleType availability')
      .populate('delivery');

    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/donations/:id
// ─────────────────────────────────────────────────────────────────────────────
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('donor', 'name avatar phone impactScore')
      .populate('assignedNGO', 'name orgName avatar')
      .populate('assignedVolunteer', 'name avatar vehicleType phone availability')
      .populate('delivery');

    if (!donation) return res.status(404).json({ error: 'Donation not found' });

    await Donation.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ success: true, donation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/donations — Create (donor only)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
  '/',
  protect,
  restrictTo('donor', 'admin'),
  upload.array('images', 5),
  async (req, res) => {
    try {
      const {
        title, description, foodType, quantity, quantityUnit,
        cookedAt, expiresAt,
        pickupAddress, city, state, landmark, lat, lng,
        contactName, contactPhone, specialInstructions,
      } = req.body;

      let images = [];
      if (req.files?.length) {
        images = await uploadMultipleToCloudinary(req.files, 'donations');
      }

      const cookedDate = new Date(cookedAt);
      const expiresDate = new Date(expiresAt);
      const urgencyScore = computeUrgencyScore(expiresDate);
      const freshnessScore = computeFreshnessScore(cookedDate, foodType);

      const donation = await Donation.create({
        title, description, foodType,
        quantity: parseFloat(quantity),
        quantityUnit: quantityUnit || 'servings',
        cookedAt: cookedDate,
        expiresAt: expiresDate,
        images, urgencyScore, freshnessScore,
        pickupLocation: {
          type: 'Point',
          coordinates: [parseFloat(lng), parseFloat(lat)],
          address: pickupAddress, city, state, landmark,
        },
        contactName: contactName || req.user.name,
        contactPhone: contactPhone || req.user.phone,
        specialInstructions,
        donor: req.user._id,
      });

      // Notify nearby NGOs
      const matches = await findMatchingNGOs(donation, 10);
      for (const { ngo } of matches) {
        await sendNotification(ngo._id.toString(), {
          type: 'new_donation_nearby',
          title: '🍱 New Food Available Nearby!',
          message: `${donation.title} — ${donation.quantity} ${donation.quantityUnit} available. ${Math.round((new Date(donation.expiresAt) - Date.now()) / 3600000)}h remaining.`,
          priority: urgencyScore >= 70 ? 'urgent' : 'medium',
          metadata: { donationId: donation._id },
          actionUrl: `/donations/${donation._id}`,
        });
      }

      // Update donor stats
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { totalDonations: 1, impactScore: 10 },
      });

      res.status(201).json({ success: true, donation });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/donations/:id/status
// ─────────────────────────────────────────────────────────────────────────────
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ error: 'Not found' });

    // FIX #3: allowedTransitions was defined but never enforced.
    // Also the original had admin: Object.keys({}) which evaluates to []
    // meaning admins could never change any status.
    const allowedTransitions = {
      donor: ['cancelled'],
      ngo: ['reserved', 'cancelled'],
      volunteer: ['picked_up', 'delivered'],
      admin: ['available', 'reserved', 'picked_up', 'delivered', 'expired', 'cancelled'],
    };

    const allowed = allowedTransitions[req.user.role] || [];
    if (!allowed.includes(status)) {
      return res.status(403).json({
        error: `Your role (${req.user.role}) is not allowed to set status to "${status}"`,
      });
    }

    donation.status = status;
    await donation.save();

    // Broadcast real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(`tracking:${donation._id}`).emit('donation:status', {
        status,
        donationId: donation._id,
      });
    }

    if (donation.donor) {
      await sendNotification(donation.donor.toString(), {
        type: 'donation_reserved',
        title: 'Donation status updated',
        message: `"${donation.title}" is now ${status.replace(/_/g, ' ')}`,
        priority: 'medium',
        metadata: { donationId: donation._id },
      });
    }

    res.json({ success: true, donation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/donations/:id
// ─────────────────────────────────────────────────────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ error: 'Not found' });

    if (
      donation.donor.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await donation.deleteOne();
    res.json({ success: true, message: 'Donation deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
