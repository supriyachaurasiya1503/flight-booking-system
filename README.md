# ✈ NextStop — Airline Booking System

A full-stack airline ticket booking platform built with **React + Tailwind CSS** on the frontend and **Node.js + Express + MySQL (Sequelize)** on the backend.

---

## 🗂 Project Structure

```
NextStop/
├── client/                 # React + Vite + Tailwind frontend
│   ├── public/
│   └── src/
│       ├── api/            # Axios instance with auth interceptor
│       ├── components/     # Navbar, Footer, FlightCard, SeatMap, …
│       ├── context/        # AuthContext, ToastContext
│       ├── pages/          # Home, Login, Register, Search, Booking, …
│       │   └── admin/      # Admin dashboard pages
│       └── utils/          # Date / currency formatters
│
├── server/                 # Node.js + Express + Sequelize backend
│   └── src/
│       ├── config/         # Sequelize database connection
│       ├── controllers/    # auth, flight, booking, payment, admin
│       ├── middleware/      # auth guard, error handler, validator
│       ├── models/         # All 16 Sequelize models + associations
│       ├── routes/         # Express routers
│       ├── seed/           # Sample data seeder
│       └── utils/          # ApiError, JWT helpers, PNR generator
│
├── database/
│   └── schema.sql          # Reference SQL (Sequelize also auto-syncs)
│
└── README.md
```

---

## ⚙️ Prerequisites

| Dependency | Minimum version |
|---|---|
| Node.js | 18.x |
| npm | 9.x |
| MySQL | 8.x |

---

## 🚀 Quick Start

### 1. Clone / unzip the project

```bash
cd NextStop
```

### 2. Create and configure MySQL database

Log into MySQL and create the database:

```sql
CREATE DATABASE nextstop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Configure the server environment

```bash
cp server/.env.example server/.env
```

Open `server/.env` and fill in your MySQL credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=nextstop
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=change_this_to_a_long_random_secret
```

### 4. Configure the client environment (optional)

```bash
echo "VITE_API_URL=http://localhost:5000/api" > client/.env
```

By default the Vite dev server proxies `/api` to `localhost:5000`, so this step is only needed for production builds.

### 5. Install all dependencies

```bash
# From the NextStop/ root:
cd server && npm install
cd ../client && npm install
```

### 6. Seed the database with sample data

```bash
cd server && npm run seed
```

This creates:
- ✅ 8 airports (DEL, BOM, DXB, LHR, CDG, JFK, NRT, SIN)
- ✅ 4 airlines (Air India, Vistara, Turkish Airlines, British Airways)
- ✅ 4 aircraft with full seat maps (~246–300 seats each)
- ✅ 14 routes across these airports
- ✅ 14 daily flight schedules with Economy / Premium Economy / Business fares
- ✅ 3 seat classes (Economy, Premium Economy, Business)
- ✅ Admin account: `admin@nextstop.com` / `Admin@123`
- ✅ Demo customer: `demo@nextstop.com` / `Demo@123`

### 7. Start the backend

```bash
cd server && npm run dev
# API listening at http://localhost:5000
```

### 8. Start the frontend

```bash
cd client && npm run dev
# App running at http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## 🌐 Features

### Customer
| Feature | Description |
|---|---|
| Authentication | Register / Login / Logout with JWT |
| Flight Search | Search by source, destination, date and class |
| Seat Map | Visual interactive aircraft seat map per flight |
| Booking | Multi-step flow: Passenger → Seat → Payment → Confirmed |
| PNR | Auto-generated unique booking reference (e.g. NX7K2P) |
| My Bookings | View all bookings with expandable details |
| Cancellation | Cancel with automatic mock refund processing |
| Profile | View and update personal details |

### Admin
| Feature | Description |
|---|---|
| Dashboard | KPI cards: customers, bookings, schedules, revenue |
| Airlines | Create / Edit / Delete airlines |
| Airports | Create / Edit / Delete airports |
| Schedules | Create schedules with per-class fare configuration |
| Bookings | View all bookings with search and filter |

---

## 📡 API Reference

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register new customer |
| POST | `/auth/login` | Public | Login, returns JWT |
| GET | `/auth/me` | User | Get current user |
| PUT | `/auth/me` | User | Update profile |

### Flights
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/airports` | Public | List all airports |
| GET | `/airlines` | Public | List all airlines |
| GET | `/flights/search?source=DEL&destination=DXB&date=2026-07-15` | Public | Search available flights |
| GET | `/flights/instance/:id` | Public | Get flight instance details |
| GET | `/flights/instance/:id/seats?class_id=1` | Public | Get seat map |

### Bookings
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/bookings` | User | Create booking |
| GET | `/bookings/my` | User | Get current user's bookings |
| GET | `/bookings/:id` | User | Get specific booking |
| POST | `/bookings/:id/cancel` | User | Cancel booking |

### Payments
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/payments/:bookingId/pay` | User | Mock-pay for a booking |

### Admin (all require admin role)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/dashboard` | Stats and recent bookings |
| POST/PUT/DELETE | `/admin/airlines/:id?` | Manage airlines |
| POST/PUT/DELETE | `/admin/airports/:id?` | Manage airports |
| GET/POST/PUT/DELETE | `/admin/schedules/:id?` | Manage schedules + fares |
| GET | `/admin/aircraft` | List aircraft |
| POST | `/admin/aircraft` | Add aircraft (auto-generates seat map) |
| GET | `/admin/routes` | List routes |
| POST | `/admin/routes` | Create route |
| GET/PUT | `/admin/flight-instances/:id` | Update flight status/gate |
| GET | `/admin/bookings` | All bookings (filterable) |

---

## 🗃 Database Tables

| Table | Purpose |
|---|---|
| users | Registered customers and admins |
| passengers | Per-booking traveller details |
| airlines | Airline operators |
| airports | Origin/destination airports |
| aircraft | Individual planes (owned by an airline) |
| flight_routes | Source → destination pairs with distance/duration |
| flight_schedules | Recurring flight timetable (airline + route + aircraft) |
| flight_instances | Concrete departure on a specific date |
| seat_classes | Economy / Premium Economy / Business definitions |
| seats | Physical seat layout of each aircraft |
| fares | Price per class per schedule |
| bookings | Customer booking header (PNR, status, total) |
| booking_passengers | Per-passenger segment (seat, class, fare) |
| payments | Mock payment records |
| cancellations | Cancellation events |
| refunds | Refund records linked to cancellations |

---

## 🔐 Security

- Passwords hashed with **bcryptjs** (10 rounds)
- Stateless **JWT** authentication (7-day expiry)
- Route-level **role guards** (customer vs admin)
- Sequelize parameterised queries (SQL injection prevention)
- CORS locked to `CLIENT_URL` in production

---

## 🚢 Deployment Guide

### Backend (e.g. Railway, Render, Heroku)

1. Set all environment variables from `server/.env.example`
2. Make sure `NODE_ENV=production`
3. Start command: `node src/server.js`
4. Run `npm run seed` once to populate the database

### Frontend (e.g. Vercel, Netlify)

1. Set `VITE_API_URL=https://your-api-domain.com/api`
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Configure SPA fallback to `index.html`

---

## 🧪 Testing the App

After setup, use these credentials:

| Role | Email | Password |
|---|---|---|
| Customer | demo@nextstop.com | Demo@123 |
| Admin | admin@nextstop.com | Admin@123 |

**Typical customer flow:**
1. Go to **Home** → fill in the search form (try DEL → DXB, any future date)
2. Pick a flight and select a fare class
3. Enter passenger details → choose a seat → enter mock card → confirm
4. View your PNR in **My Bookings**
5. Expand the booking and optionally cancel it

**Admin flow:**
1. Log in as admin → visit **/admin**
2. Check the dashboard stats
3. Add a new airline or airport
4. Create a new schedule with fares
5. View all customer bookings in the Bookings tab
