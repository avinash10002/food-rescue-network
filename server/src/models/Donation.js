const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String },
  foodType: {
    type: String,
    enum: ['veg', 'non-veg', 'both', 'packaged', 'beverages', 'desserts', 'raw-ingredients'],
    required: true,
  },
  quantity: { type: Number, required: true }, // in servings/kg
  quantityUnit: { type: String, enum: ['servings', 'kg', 'litres', 'boxes', 'packets'], default: 'servings' },

  images: [{ type: String }], // Cloudinary URLs

  cookedAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },

  status: {
    type: String,
    enum: ['available', 'reserved', 'picked_up', 'delivered', 'expired', 'cancelled'],
    default: 'available',
    index: true,
  },

  urgencyScore: { type: Number, default: 0 }, // 0–100, recomputed by cron
  freshnessScore: { type: Number, default: 100 }, // AI freshness indicator

  // Location
  pickupLocation: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }, // [lng, lat]
    address: { type: String, required: true },
    city: String,
    state: String,
    landmark: String,
  },

  // Contact
  contactName: String,
  contactPhone: String,
  specialInstructions: String,

  // Relations
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedNGO: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedVolunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  delivery: { type: mongoose.Schema.Types.ObjectId, ref: 'Delivery' },

  // Metadata
  views: { type: Number, default: 0 },
  isRecurring: { type: Boolean, default: false },
  recurringSchedule: String,

  notifiedNGOs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, {
  timestamps: true,
});

donationSchema.index({ pickupLocation: '2dsphere' });
donationSchema.index({ status: 1, expiresAt: 1 });
donationSchema.index({ donor: 1, createdAt: -1 });

module.exports = mongoose.model('Donation', donationSchema);
