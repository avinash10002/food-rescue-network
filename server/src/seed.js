const User = require('./models/User');

const DEMO_USERS = [
  {
    name: 'Demo Donor',
    email: 'donor@demo.com',
    password: 'demo123',
    role: 'donor',
    phone: '9000000001',
    isVerified: true,
    impactScore: 120,
    totalDonations: 8,
  },
  {
    name: 'Demo NGO',
    email: 'ngo@demo.com',
    password: 'demo123',
    role: 'ngo',
    orgName: 'Feed The World NGO',
    orgType: 'Non-Profit',
    registrationNumber: 'NGO-2024-001',
    capacity: 500,
    preferredCategories: ['veg', 'cooked'],
    serviceRadius: 20,
    phone: '9000000002',
    isVerified: true,
    impactScore: 340,
    mealsServed: 1200,
  },
  {
    name: 'Demo Volunteer',
    email: 'volunteer@demo.com',
    password: 'demo123',
    role: 'volunteer',
    vehicleType: 'bike',
    availability: true,
    phone: '9000000003',
    isVerified: true,
    impactScore: 75,
    totalDeliveries: 23,
    location: {
      type: 'Point',
      coordinates: [0, 0],
      city: 'Demo City',
      address: '123 Demo Street',
    },
  },
  {
    name: 'Demo Admin',
    email: 'admin@demo.com',
    password: 'demo123',
    role: 'admin',
    phone: '9000000004',
    isVerified: true,
    impactScore: 999,
  },
];

/**
 * Seed demo accounts into the database.
 * Safe to call on every startup — skips accounts that already exist.
 */
const seedDemoAccounts = async () => {
  let created = 0;
  for (const demo of DEMO_USERS) {
    const exists = await User.findOne({ email: demo.email });
    if (!exists) {
      await User.create(demo);
      created++;
    }
  }
  if (created > 0) {
    console.log(`🌱 Seeded ${created} demo account(s) into the database.`);
    console.log('   donor@demo.com / ngo@demo.com / volunteer@demo.com / admin@demo.com  →  password: demo123');
  } else {
    console.log('✅ Demo accounts already present — skipping seed.');
  }
};

module.exports = { seedDemoAccounts };
