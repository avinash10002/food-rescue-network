const express = require('express');
const Donation = require('../models/Donation');
const Delivery = require('../models/Delivery');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/track/:donationId — Get tracking info
router.get('/:donationId', async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.donationId)
      .populate('donor', 'name avatar phone')
      .populate('assignedNGO', 'name orgName avatar phone location')
      .populate('assignedVolunteer', 'name avatar phone vehicleType')
      .populate('delivery');
    if (!donation) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true, donation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/track/delivery/:deliveryId
router.get('/delivery/:deliveryId', protect, async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.deliveryId)
      .populate('donation', 'title images pickupLocation expiresAt quantity contactPhone')
      .populate('volunteer', 'name avatar phone vehicleType')
      .populate('ngo', 'name orgName avatar location');
    if (!delivery) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true, delivery });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
