# 🌱 Food Rescue Network

> **Fighting food waste. One meal at a time.**

A production-ready, hackathon-winning full-stack platform connecting food donors with NGOs and volunteers for real-time surplus food distribution.

---

## ✨ Features

| Module | Status |
|--------|--------|
| 🔐 JWT Authentication + Role Selection | ✅ |
| 🍱 Multi-step Donation Form + Cloudinary Upload | ✅ |
| 🤖 AI-powered NGO Matching Algorithm | ✅ |
| 🗺️ Live Tracking with Google Maps + Socket.io | ✅ |
| ⏰ Expiry Countdown + Urgency Engine | ✅ |
| 📦 Delivery Verification (OTP + QR) | ✅ |
| 🔔 Real-time Notifications Panel | ✅ |
| 📊 Admin Dashboard with Charts | ✅ |
| 🏆 Gamification Badges + Leaderboard | ✅ |
| 🌙 Dark Mode | ✅ |
| 📱 Mobile-first Responsive | ✅ |
| 🐳 Docker Ready | ✅ |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account (free)
- Google Maps API key (optional)

### 1. Clone & Setup

```bash
git clone <repo>
cd food-rescue-network
```

### 2. Configure Environment Variables

**Backend** — Edit `server/.env`:
```env
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_secret
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

**Frontend** — Edit `client/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key
```

### 3. Start Development

**Option A — One-click (Windows):**
```
Double-click start.bat
```

**Option B — Manual:**
```bash
# Terminal 1 - Backend
cd server && npm install && npm run dev

# Terminal 2 - Frontend  
cd client && npm install && npm run dev
```

### 4. Open App
- 🌐 Frontend: http://localhost:3000
- 🔌 Backend API: http://localhost:5000/api
- ❤️ Health Check: http://localhost:5000/api/health

---

## 🏗️ Architecture

```
food-rescue-network/
├── client/          # Next.js 14 + Tailwind CSS + Framer Motion
│   └── src/
│       ├── app/     # Pages (landing, auth, dashboards)
│       ├── components/  # Reusable UI components
│       ├── store/   # Zustand state management
│       └── lib/     # Axios client, utilities
│
├── server/          # Node.js + Express
│   └── src/
│       ├── models/  # MongoDB Mongoose schemas
│       ├── routes/  # REST API routes
│       ├── services/  # Business logic (matching, sockets, cloudinary)
│       └── jobs/    # Cron jobs (expiry engine)
│
└── start.bat        # One-click startup
```

---

## 👥 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Donor | donor@demo.com | demo123 |
| NGO | ngo@demo.com | demo123 |
| Volunteer | volunteer@demo.com | demo123 |
| Admin | admin@demo.com | demo123 |

> **Note:** Create these in MongoDB first or use the `/api/auth/register` endpoint

---

## 🐳 Docker

```bash
docker-compose up --build
```

---

## 📡 API Documentation

**Base URL:** `http://localhost:5000/api`

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/register | Register with role selection |
| POST | /auth/login | Login, returns JWT tokens |
| GET | /auth/me | Get current user |
| PUT | /auth/profile | Update profile + avatar |

### Donations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /donations | List with geo-filter |
| POST | /donations | Create donation |
| GET | /donations/:id | Single donation |
| PUT | /donations/:id/status | Update status |

### Matching
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /match/find | Find matching NGOs |
| POST | /match/assign | Assign NGO + volunteer |

### Deliveries
| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT | /deliveries/:id/status | Update delivery status |
| PUT | /deliveries/:id/location | Volunteer location update |
| POST | /deliveries/:id/proof | Upload proof images |
| POST | /deliveries/:id/verify-otp | OTP verification |

### Admin (Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /admin/stats | Platform analytics |
| GET | /admin/users | User management |
| PUT | /admin/users/:id/ban | Ban user |

---

## 🏆 Built for Hackathon

**Impact:** Every 1kg of food rescued prevents ~2.5kg CO₂ equivalent emissions.

**Tech Stack:**
- ⚛️ Next.js 14 App Router
- 🎨 Tailwind CSS + Framer Motion
- 🟢 Node.js + Express
- 🍃 MongoDB + Mongoose
- 🔌 Socket.io (real-time)
- ☁️ Cloudinary (images)
- 🔐 JWT Auth
- 🗺️ Google Maps API

---

*Made with 💚 to fight food waste*
