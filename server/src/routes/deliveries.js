const express = require('express');

const Delivery = require('../models/Delivery');
const Donation = require('../models/Donation');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { upload, uploadMultipleToCloudinary } = require('../services/cloudinaryService');
const {
  broadcastDonationUpdate,
  broadcastLocationUpdate,
  sendNotification,
} = require('../services/socketService');

const router = express.Router();

function canAccessDelivery(delivery, reqUser, donorId) {
  const userId = reqUser._id.toString();

  return (
    reqUser.role === 'admin' ||
    delivery.volunteer?.toString() === userId ||
    delivery.ngo?.toString() === userId ||
    donorId === userId
  );
}

function canManageDelivery(delivery, reqUser) {
  const userId = reqUser._id.toString();

  return (
    reqUser.role === 'admin' ||
    delivery.volunteer?.toString() === userId ||
    delivery.ngo?.toString() === userId
  );
}

function isAllowedStatusTransition(currentStatus, nextStatus, role) {
  if (role === 'admin') {
    return true;
  }

  const transitions = {
    pending: ['accepted', 'failed'],
    accepted: ['en_route_pickup', 'failed'],
    en_route_pickup: ['picked_up', 'failed'],
    picked_up: ['en_route_delivery', 'failed'],
    en_route_delivery: ['delivered', 'failed'],
    delivered: [],
    failed: [],
  };

  return (transitions[currentStatus] || []).includes(nextStatus);
}

async function setVolunteerAvailability(volunteerId, availability) {
  if (!volunteerId) {
    return;
  }

  await User.findByIdAndUpdate(volunteerId, { availability });
}

// GET /api/deliveries/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id)
      .populate('donation', 'title images pickupLocation expiresAt quantity donor')
      .populate('volunteer', 'name avatar phone vehicleType availability')
      .populate('ngo', 'name orgName avatar phone');

    if (!delivery) {
      return res.status(404).json({ error: 'Delivery not found' });
    }

    const donorId = delivery.donation?.donor?.toString();
    if (!canAccessDelivery(delivery, req.user, donorId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    res.json({ success: true, delivery });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/deliveries/:id/location
router.put('/:id/location', protect, async (req, res) => {
  try {
    const { lat, lng } = req.body;

    if (lat == null || lng == null) {
      return res.status(400).json({ error: 'lat and lng are required.' });
    }

    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ error: 'Delivery not found' });
    }

    if (
      req.user.role !== 'admin' &&
      delivery.volunteer?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: 'Only the assigned volunteer can update location.' });
    }

    await Delivery.findByIdAndUpdate(req.params.id, {
      volunteerLocation: {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)],
        updatedAt: new Date(),
      },
    });

    await broadcastLocationUpdate(req.params.id, { lat, lng, timestamp: Date.now() });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/deliveries/:id/status
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status, note, lat, lng } = req.body;

    const delivery = await Delivery.findById(req.params.id)
      .populate('donation', 'title donor status');

    if (!delivery) {
      return res.status(404).json({ error: 'Not found' });
    }

    if (!canManageDelivery(delivery, req.user)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const allowedByRole = {
      volunteer: ['accepted', 'en_route_pickup', 'picked_up', 'en_route_delivery', 'delivered', 'failed'],
      ngo: ['failed'],
      admin: ['pending', 'accepted', 'en_route_pickup', 'picked_up', 'en_route_delivery', 'delivered', 'failed'],
    };

    const allowedStatuses = allowedByRole[req.user.role] || [];
    if (!allowedStatuses.includes(status)) {
      return res.status(403).json({
        error: `Your role (${req.user.role}) cannot set delivery status to "${status}"`,
      });
    }

    if (!isAllowedStatusTransition(delivery.status, status, req.user.role)) {
      return res.status(409).json({
        error: `Delivery cannot move from "${delivery.status}" to "${status}" right now.`,
      });
    }

    delivery.status = status;
    delivery.timeline.push({
      status,
      note,
      timestamp: new Date(),
      location: { lat, lng },
    });

    if (status === 'accepted') {
      await setVolunteerAvailability(delivery.volunteer, false);

      await Promise.all([
        delivery.donation?.donor &&
          sendNotification(delivery.donation.donor.toString(), {
            type: 'pickup_accepted',
            title: 'Volunteer accepted the delivery',
            message: 'A delivery volunteer has accepted your donation and will begin pickup soon.',
            priority: 'high',
            metadata: { deliveryId: delivery._id, donationId: delivery.donation._id },
          }),
        delivery.ngo &&
          sendNotification(delivery.ngo.toString(), {
            type: 'pickup_accepted',
            title: 'Volunteer confirmed',
            message: 'Your assigned volunteer accepted the delivery request.',
            priority: 'medium',
            metadata: { deliveryId: delivery._id, donationId: delivery.donation._id },
          }),
      ]);
    }

    if (status === 'picked_up') {
      await Donation.findByIdAndUpdate(delivery.donation._id, { status: 'picked_up' });
    }

    if (status === 'delivered') {
      delivery.completedAt = new Date();

      await Donation.findByIdAndUpdate(delivery.donation._id, { status: 'delivered' });
      await setVolunteerAvailability(delivery.volunteer, true);

      if (delivery.volunteer) {
        await User.findByIdAndUpdate(delivery.volunteer, {
          $inc: { totalDeliveries: 1, impactScore: 20 },
        });
      }

      await User.findByIdAndUpdate(delivery.ngo, { $inc: { impactScore: 15 } });

      if (delivery.donation?.donor) {
        await sendNotification(delivery.donation.donor.toString(), {
          type: 'delivery_completed',
          title: 'Food delivered successfully',
          message: 'Your donation reached the NGO successfully.',
          priority: 'high',
          metadata: { deliveryId: delivery._id, donationId: delivery.donation._id },
        });
      }

      if (delivery.ngo) {
        await sendNotification(delivery.ngo.toString(), {
          type: 'delivery_completed',
          title: 'Delivery completed',
          message: `"${delivery.donation.title}" has been delivered successfully.`,
          priority: 'high',
          metadata: { deliveryId: delivery._id, donationId: delivery.donation._id },
        });
      }
    }

    if (status === 'failed') {
      await setVolunteerAvailability(delivery.volunteer, true);
    }

    await delivery.save();
    const donationStatus =
      status === 'picked_up'
        ? 'picked_up'
        : status === 'delivered'
          ? 'delivered'
          : delivery.donation.status;
    await broadcastDonationUpdate(delivery.donation._id.toString(), {
      status: donationStatus,
      deliveryStatus: status,
    });

    res.json({ success: true, delivery });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/deliveries/:id/proof
router.post('/:id/proof', protect, upload.array('proof', 3), async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ error: 'Delivery not found' });
    }

    if (
      req.user.role !== 'admin' &&
      delivery.volunteer?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: 'Only the assigned volunteer can upload proof.' });
    }

    const { receiverName, deliveryNotes } = req.body;
    let proofImages = [];

    if (req.files?.length) {
      proofImages = await uploadMultipleToCloudinary(req.files, 'delivery-proofs');
    }

    const updated = await Delivery.findByIdAndUpdate(
      req.params.id,
      { proofImages, receiverName, deliveryNotes },
      { new: true }
    );

    res.json({ success: true, delivery: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/deliveries/:id/verify-otp
router.post('/:id/verify-otp', protect, async (req, res) => {
  try {
    const { otp } = req.body;

    if (!otp) {
      return res.status(400).json({ error: 'OTP is required.' });
    }

    const delivery = await Delivery.findById(req.params.id).select('+otp');
    if (!delivery) {
      return res.status(404).json({ error: 'Not found' });
    }

    if (!canManageDelivery(delivery, req.user)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    if (delivery.otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    if (delivery.otpExpires.getTime() < Date.now()) {
      return res.status(400).json({ error: 'OTP expired' });
    }

    delivery.isOtpVerified = true;
    await delivery.save();

    res.json({ success: true, message: 'OTP verified' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
