const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: {
    type: String,
    enum: [
      'new_donation_nearby',
      'donation_reserved',
      'pickup_accepted',
      'pickup_started',
      'delivery_completed',
      'expiry_alert',
      'emergency_alert',
      'badge_earned',
      'review_received',
      'system',
    ],
    required: true,
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  metadata: mongoose.Schema.Types.Mixed, // e.g. { donationId, deliveryId }
  actionUrl: String,
}, {
  timestamps: true,
});

notificationSchema.index({ user: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
