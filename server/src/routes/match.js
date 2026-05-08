const express = require('express');
const QRCode = require('qrcode');

const Delivery = require('../models/Delivery');
const Donation = require('../models/Donation');
const { protect } = require('../middleware/auth');
const {
  computeVolunteerDistance,
  findAndReserveNearestVolunteer,
  findAvailableVolunteers,
  findMatchingNGOs,
  reserveVolunteerById,
} = require('../services/matchingService');
const { sendNotification } = require('../services/socketService');

const router = express.Router();

// POST /api/match/find
router.post('/find', protect, async (req, res) => {
  try {
    const { donationId } = req.body;
    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    const [ngoMatches, volunteers] = await Promise.all([
      findMatchingNGOs(donation),
      findAvailableVolunteers(donation),
    ]);

    res.json({
      success: true,
      ngos: ngoMatches.map(({ ngo, distance, score, isRecommended }) => ({
        _id: ngo._id,
        name: ngo.name,
        orgName: ngo.orgName,
        avatar: ngo.avatar,
        capacity: ngo.capacity,
        preferredCategories: ngo.preferredCategories,
        impactScore: ngo.impactScore,
        distance,
        matchScore: score,
        isRecommended,
      })),
      volunteers: volunteers.map((volunteer) => ({
        _id: volunteer._id,
        name: volunteer.name,
        avatar: volunteer.avatar,
        vehicleType: volunteer.vehicleType,
        impactScore: volunteer.impactScore,
        location: volunteer.location,
        distance: computeVolunteerDistance(donation, volunteer),
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/match/assign
router.post('/assign', protect, async (req, res) => {
  try {
    const { donationId, ngoId: requestedNgoId, volunteerId } = req.body;

    if (req.user.role !== 'ngo' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only NGOs or admins can reserve a donation.' });
    }

    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }
    if (donation.status !== 'available') {
      return res.status(409).json({ error: 'This donation is no longer available.' });
    }

    const ngoId = req.user.role === 'ngo' ? req.user._id : requestedNgoId;
    if (!ngoId) {
      return res.status(400).json({ error: 'An NGO must be selected for this reservation.' });
    }

    let assignedVolunteer = null;
    let deliveryDistance = null;

    if (volunteerId) {
      assignedVolunteer = await reserveVolunteerById(volunteerId);
      if (!assignedVolunteer) {
        return res.status(409).json({ error: 'Selected volunteer is no longer available.' });
      }
      deliveryDistance = computeVolunteerDistance(donation, assignedVolunteer);
    } else {
      const reservedVolunteer = await findAndReserveNearestVolunteer(donation);
      if (!reservedVolunteer) {
        return res.status(409).json({
          error: 'No nearby available volunteer was found. Ask a volunteer to go available and try again.',
        });
      }

      assignedVolunteer = reservedVolunteer.volunteer;
      deliveryDistance = reservedVolunteer.distance;
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const qrData = JSON.stringify({ donationId, otp, timestamp: Date.now() });
    const qrCode = await QRCode.toDataURL(qrData);

    const delivery = await Delivery.create({
      donation: donationId,
      ngo: ngoId,
      volunteer: assignedVolunteer?._id || undefined,
      otp,
      otpExpires: new Date(Date.now() + 24 * 3600000),
      qrCode,
      status: 'pending',
      distance: deliveryDistance || undefined,
      timeline: [
        {
          status: 'pending',
          timestamp: new Date(),
          note: 'NGO reserved the donation. Waiting for volunteer acceptance.',
        },
      ],
    });

    await Donation.findByIdAndUpdate(donationId, {
      status: 'reserved',
      assignedNGO: ngoId,
      assignedVolunteer: assignedVolunteer?._id || undefined,
      delivery: delivery._id,
    });

    await Promise.all([
      donation.donor &&
        sendNotification(donation.donor.toString(), {
          type: 'pickup_accepted',
          title: 'Donation reserved by an NGO',
          message: 'An NGO reserved your donation and the nearest available volunteer has been notified.',
          priority: 'high',
          metadata: { donationId, deliveryId: delivery._id },
        }),
      assignedVolunteer &&
        sendNotification(assignedVolunteer._id.toString(), {
          type: 'pickup_accepted',
          title: 'New delivery request',
          message: `You are the nearest available volunteer for "${donation.title}". Please accept this delivery.`,
          priority: 'high',
          metadata: { donationId, deliveryId: delivery._id },
        }),
      sendNotification(ngoId.toString(), {
        type: 'pickup_accepted',
        title: 'Donation reserved',
        message: assignedVolunteer
          ? 'The nearest available volunteer has been assigned and is waiting to accept.'
          : 'Your NGO reserved this donation, but volunteer assignment is still pending.',
        priority: 'medium',
        metadata: { donationId, deliveryId: delivery._id },
      }),
    ]);

    const updatedDonation = await Donation.findById(donationId)
      .populate('donor', 'name avatar phone impactScore')
      .populate('assignedNGO', 'name orgName avatar phone location')
      .populate('assignedVolunteer', 'name avatar phone vehicleType availability')
      .populate('delivery');

    res.status(201).json({
      success: true,
      delivery,
      donation: updatedDonation,
      assignedVolunteer,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/match/volunteers/:donationId
router.get('/volunteers/:donationId', protect, async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.donationId);
    if (!donation) {
      return res.status(404).json({ error: 'Not found' });
    }

    const volunteers = await findAvailableVolunteers(donation);
    res.json({
      success: true,
      volunteers: volunteers.map((volunteer) => ({
        _id: volunteer._id,
        name: volunteer.name,
        avatar: volunteer.avatar,
        vehicleType: volunteer.vehicleType,
        impactScore: volunteer.impactScore,
        location: volunteer.location,
        distance: computeVolunteerDistance(donation, volunteer),
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
