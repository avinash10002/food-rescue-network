const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  donation: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', required: true },
  volunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  ngo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  status: {
    type: String,
    enum: ['pending', 'accepted', 'en_route_pickup', 'picked_up', 'en_route_delivery', 'delivered', 'failed'],
    default: 'pending',
  },

  // Real-time tracking
  // NOTE: No defaults here — the field must remain undefined until the volunteer
  // sends their first location update. A 2dsphere index cannot index a document
  // where { type: "Point" } exists but coordinates is missing/empty — that causes:
  //   "Can't extract geo keys: ... volunteerLocation: { type: "Point" }"
  volunteerLocation: {
    type: { type: String, enum: ['Point'] }, // no default: 'Point'
    coordinates: { type: [Number] },         // no default []
    updatedAt: Date,
  },
  estimatedArrival: Date,
  distance: Number, // km

  // Timeline
  timeline: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String,
    location: {
      lat: Number,
      lng: Number,
    },
  }],

  // Verification
  otp: { type: String, select: false },
  otpExpires: Date,
  qrCode: String,
  isOtpVerified: { type: Boolean, default: false },

  // Proof
  proofImages: [{ type: String }], // Cloudinary URLs
  receiverName: String,
  receiverSignature: String,
  deliveryNotes: String,

  // Ratings
  donorRating: Number,
  ngoRating: Number,

  completedAt: Date,
}, {
  timestamps: true,
});

// sparse: true — skips documents where volunteerLocation is not yet set.
// This prevents "Can't extract geo keys" when a delivery is created without
// an initial volunteer location (which is always the case at creation time).
deliverySchema.index({ volunteerLocation: '2dsphere' }, { sparse: true });

module.exports = mongoose.model('Delivery', deliverySchema);
