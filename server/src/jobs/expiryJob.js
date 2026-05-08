const cron = require('node-cron');
const Donation = require('../models/Donation');
const { sendNotification } = require('../services/socketService');
const { computeUrgencyScore } = require('../services/matchingService');

function startExpiryJob() {
  // Run every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    try {
      const now = new Date();

      // Auto-expire overdue donations
      const expired = await Donation.updateMany(
        { status: 'available', expiresAt: { $lte: now } },
        { $set: { status: 'expired' } }
      );
      if (expired.modifiedCount > 0) {
        console.log(`⏰ Auto-expired ${expired.modifiedCount} donations`);
      }

      // Update urgency scores for active donations
      const activeDonations = await Donation.find({
        status: 'available',
        expiresAt: { $gt: now },
      });

      for (const donation of activeDonations) {
        const urgencyScore = computeUrgencyScore(donation.expiresAt);
        await Donation.findByIdAndUpdate(donation._id, { urgencyScore });

        // Send urgent alert if newly high urgency
        if (urgencyScore >= 70 && donation.assignedNGO) {
          await sendNotification(donation.assignedNGO.toString(), {
            type: 'expiry_alert',
            title: '⚠️ Food Expiring Soon!',
            message: `"${donation.title}" expires in less than 3 hours. Act now!`,
            priority: 'urgent',
            metadata: { donationId: donation._id },
          });
        }
      }
    } catch (err) {
      console.error('Expiry job error:', err);
    }
  });

  console.log('⏰ Expiry job scheduled (every 5 minutes)');
}

module.exports = { startExpiryJob };
