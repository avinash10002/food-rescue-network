const User = require('../models/User');
const Donation = require('../models/Donation');

/**
 * Smart NGO Matching Algorithm
 * Scores NGOs based on: distance, capacity, urgency, food preference, rating
 */

const EARTH_RADIUS_KM = 6371;

function haversineDistance(lat1, lon1, lat2, lon2) {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getUrgencyBonus(expiresAt) {
  const hoursLeft = (new Date(expiresAt) - Date.now()) / 3600000;
  if (hoursLeft <= 1) return 50;
  if (hoursLeft <= 3) return 30;
  if (hoursLeft <= 6) return 15;
  return 0;
}

function computeUrgencyScore(expiresAt) {
  const hoursLeft = (new Date(expiresAt) - Date.now()) / 3600000;
  if (hoursLeft <= 0) return 100;
  if (hoursLeft <= 1) return 90;
  if (hoursLeft <= 3) return 70;
  if (hoursLeft <= 6) return 50;
  if (hoursLeft <= 12) return 30;
  return 10;
}

function computeFreshnessScore(cookedAt, foodType) {
  const hoursOld = (Date.now() - new Date(cookedAt)) / 3600000;
  const maxHours = foodType === 'packaged' ? 72 : foodType === 'raw-ingredients' ? 48 : 6;
  const freshness = Math.max(0, 100 - (hoursOld / maxHours) * 100);
  return Math.round(freshness);
}

async function findMatchingNGOs(donation, maxResults = 5) {
  const [donLng, donLat] = donation.pickupLocation.coordinates;

  // Find NGOs within 25km radius
  const nearbyNGOs = await User.find({
    role: 'ngo',
    isActive: true,
    isBanned: false,
    'location.coordinates': { $ne: [0, 0] },
    location: {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [donLng, donLat] },
        $maxDistance: 25000, // 25km in meters
      },
    },
  }).limit(20);

  const scored = nearbyNGOs.map((ngo) => {
    const [ngoLng, ngoLat] = ngo.location.coordinates;
    const distKm = haversineDistance(donLat, donLng, ngoLat, ngoLng);

    // Scoring weights
    const distanceScore = Math.max(0, (1 - distKm / 25) * 40); // 40 pts max
    const capacityScore = ngo.capacity ? Math.min(30, (ngo.capacity / 100) * 30) : 15; // 30 pts max
    const urgencyBonus = getUrgencyBonus(donation.expiresAt); // up to 50 pts (shared)
    const preferenceMatch =
      !ngo.preferredCategories?.length ||
      ngo.preferredCategories.includes(donation.foodType) ||
      ngo.preferredCategories.includes('both')
        ? 20
        : 0; // 20 pts
    const ratingScore = (ngo.impactScore / 1000) * 10; // 10 pts max

    const totalScore = distanceScore + capacityScore + urgencyBonus * 0.3 + preferenceMatch + ratingScore;

    return {
      ngo,
      distance: Math.round(distKm * 10) / 10,
      score: Math.round(totalScore),
      breakdown: { distanceScore, capacityScore, preferenceMatch, ratingScore },
      isRecommended: totalScore > 60,
    };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
}

async function findAvailableVolunteers(donation, maxResults = 10, excludedVolunteerIds = []) {
  const excludedIds = excludedVolunteerIds
    .filter(Boolean)
    .map((value) => value.toString());

  const baseFilter = {
    role: 'volunteer',
    isActive: true,
    isBanned: false,
    availability: true,
    ...(excludedIds.length ? { _id: { $nin: excludedIds } } : {}),
  };

  // Try geo search first if the donation has a real pickup location
  const [donLng, donLat] = donation.pickupLocation?.coordinates || [0, 0];
  const hasLocation = donLng !== 0 || donLat !== 0;

  if (hasLocation) {
    try {
      const nearby = await User.find({
        ...baseFilter,
        'location.coordinates': { $ne: [0, 0] },
        location: {
          $nearSphere: {
            $geometry: { type: 'Point', coordinates: [donLng, donLat] },
            $maxDistance: 50000, // expanded to 50 km so demo works
          },
        },
      }).limit(maxResults);

      // If we found geo-located volunteers return them,
      // otherwise fall through to the no-location pool below
      if (nearby.length > 0) return nearby;
    } catch (_) {
      // $nearSphere requires a 2dsphere index — if it fails, fall through
    }
  }

  // Fallback: return all available volunteers regardless of location
  // (covers demo accounts and volunteers who haven't set GPS yet)
  return User.find(baseFilter).limit(maxResults);
}

function computeVolunteerDistance(donation, volunteer) {
  const [donLng, donLat] = donation.pickupLocation.coordinates;
  const [volLng = 0, volLat = 0] = volunteer.location?.coordinates || [];
  return Math.round(haversineDistance(donLat, donLng, volLat, volLng) * 10) / 10;
}

async function reserveVolunteerById(volunteerId) {
  return User.findOneAndUpdate(
    {
      _id: volunteerId,
      role: 'volunteer',
      isActive: true,
      isBanned: false,
      availability: true,
    },
    { availability: false },
    { new: true }
  );
}

async function findAndReserveNearestVolunteer(donation, excludedVolunteerIds = []) {
  const volunteers = await findAvailableVolunteers(donation, 10, excludedVolunteerIds);

  for (const volunteer of volunteers) {
    const reservedVolunteer = await reserveVolunteerById(volunteer._id);
    if (reservedVolunteer) {
      return {
        volunteer: reservedVolunteer,
        distance: computeVolunteerDistance(donation, reservedVolunteer),
      };
    }
  }

  return null;
}

module.exports = {
  findMatchingNGOs,
  findAvailableVolunteers,
  computeUrgencyScore,
  computeFreshnessScore,
  computeVolunteerDistance,
  reserveVolunteerById,
  findAndReserveNearestVolunteer,
};
