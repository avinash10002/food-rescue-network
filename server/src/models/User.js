const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, select: false },
  firebaseUid: { type: String, unique: true, sparse: true },
  role: {
    type: String,
    enum: ['donor', 'ngo', 'volunteer', 'admin'],
    default: 'donor',
  },
  avatar: { type: String, default: '' },
  phone: { type: String },
  bio: { type: String },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    address: String,
    city: String,
    state: String,
  },
  // NGO specific
  orgName: String,
  orgType: String,
  registrationNumber: String,
  capacity: Number, // max meals per day
  preferredCategories: [{ type: String, enum: ['veg', 'non-veg', 'both', 'packaged', 'cooked'] }],
  serviceRadius: { type: Number, default: 10 }, // km

  // Volunteer specific
  vehicleType: { type: String, enum: ['bike', 'car', 'van', 'walk', ''] },
  availability: { type: Boolean, default: false },

  // Gamification
  badges: [{
    name: String,
    icon: String,
    earnedAt: Date,
  }],
  impactScore: { type: Number, default: 0 },
  totalDonations: { type: Number, default: 0 },
  totalDeliveries: { type: Number, default: 0 },
  mealsServed: { type: Number, default: 0 },

  // Auth
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isBanned: { type: Boolean, default: false },
  banReason: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  refreshToken: String,

  pushSubscription: mongoose.Schema.Types.Mixed,
  fcmToken: String,
}, {
  timestamps: true,
});

// sparse: true skips documents where location.coordinates is [0,0] or missing,
// preventing geo index errors for users who haven't set their location yet.
userSchema.index({ location: '2dsphere' }, { sparse: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
