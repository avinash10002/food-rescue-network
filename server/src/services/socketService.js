const Notification = require('../models/Notification');

let io;

function initSocket(socketIo) {
  io = socketIo;

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Join personal room for targeted notifications
    socket.on('join:user', (userId) => {
      socket.join(`user:${userId}`);
      console.log(`User ${userId} joined their room`);
    });

    // Join donation tracking room
    socket.on('join:tracking', (donationId) => {
      socket.join(`tracking:${donationId}`);
    });

    // Volunteer updates their live location
    socket.on('volunteer:location', async ({ deliveryId, lat, lng, volunteerId }) => {
      socket.to(`tracking:${deliveryId}`).emit('location:update', { lat, lng, timestamp: Date.now() });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });
}

async function sendNotification(userId, notificationData) {
  const notification = await Notification.create({
    user: userId,
    ...notificationData,
  });

  if (io) {
    io.to(`user:${userId}`).emit('notification:new', notification);
  }

  return notification;
}

async function broadcastDonationUpdate(donationId, data) {
  if (io) {
    io.to(`tracking:${donationId}`).emit('donation:status', data);
  }
}

async function broadcastLocationUpdate(deliveryId, locationData) {
  if (io) {
    io.to(`tracking:${deliveryId}`).emit('location:update', locationData);
  }
}

function getIo() { return io; }

module.exports = { initSocket, sendNotification, broadcastDonationUpdate, broadcastLocationUpdate, getIo };
