# NextStop — Flight Booking System

A full-stack **MERN** airline ticket booking platform with flight search, interactive seat selection, fare calculation, cancellation refunds, and an admin dashboard.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-nextstop--flight--booking.vercel.app-4f46e5?style=for-the-badge)](https://nextstop-flight-booking.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend%20API-Render-46e3b7?style=for-the-badge)](https://nextstop-flight-api.onrender.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

---

## Live Links

- **Frontend (Vercel):** https://nextstop-flight-booking.vercel.app
- **Backend API (Render):** https://nextstop-flight-api.onrender.com

---

## Features

- **Flight Search & Filtering:** Query operating routes by departure city, destination, and travel date.
- **Interactive Seat Map:** Visual aircraft cabin layout with window, aisle, and exit-row selection and dynamic cabin pricing.
- **Bookings & Refunds:** Generates PNR confirmations and processes cancellations with a 90% refund calculation.
- **JWT Authentication & Admin Dashboard:** Role-based access control, passenger booking history, revenue charts (Recharts), and flight status controls.
- **In-Memory Mock DB Fallback:** Runs seamlessly without a local MongoDB instance via an automatic in-memory store.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Axios, React Router
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Helmet, CORS
- **Hosting:** Vercel (Frontend), Render (Backend)

---

## Screenshots

| Landing Page & Search | Flight Search Results |
|---|---|
| ![Landing Page](docs/screenshots/01-landing-page.png) | ![Flight Search](docs/screenshots/02-flight-search.png) |

| Interactive Seat Map | Booking Confirmation (PNR) |
|---|---|
| ![Interactive Seat Map](docs/screenshots/05-interactive-seat-map.png) | ![Booking Confirmed](docs/screenshots/06-booking-confirmed.png) |

| Passenger Dashboard (Boarding Pass) | Admin Command Center |
|---|---|
| ![Passenger Dashboard](docs/screenshots/07-passenger-dashboard.png) | ![Admin Dashboard](docs/screenshots/08-admin-dashboard.png) |

| Passenger Sign In | Mobile Responsive Home |
|---|---|
| ![Passenger Login](docs/screenshots/03-passenger-login.png) | ![Mobile Home](docs/screenshots/04-mobile-home.png) |

---

## Local Setup

```bash
git clone https://github.com/supriyachaurasiya1503/flight-booking-system.git
cd flight-booking-system
npm run install-all
```

Create `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nextstop
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d
```

Run both client and server:
```bash
npm run dev
```

Open `http://localhost:3000`.

---

## Maintainer & License

Maintained by **Supriya Chaurasiya** ([github.com/supriyachaurasiya1503](https://github.com/supriyachaurasiya1503)) · Released under the **MIT License** ([LICENSE](LICENSE)).
