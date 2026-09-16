# NextStop ✈️

[![Build Status](https://github.com/manit-team/NextStop/actions/workflows/ci.yml/badge.svg)](https://github.com/manit-team/NextStop/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Stack: MERN](https://img.shields.io/badge/Stack-MERN-blue.svg)](https://mongodb.com)

**NextStop** is a production-ready, high-fidelity full-stack Airline Booking System designed to simplify flight searches, ticket reservations, interactive seat selection, and cancellation refunds. Built using React, Express, and MongoDB, the project features a premium UI/UX design matching Maulana Azad National Institute of Technology project specifications.

---

## 🚀 Key Features

* **Real-Time Route Searches**: Instantly query operating routes by departure city, destination, and flight calendar dates.
* **Aisle-Divided Seat Maps**: Beautiful interactive aircraft seat layout maps supporting window, aisle, and emergency exit classification.
* **Dynamic Fare Computation**: Automatically calculates baggage weight, meal plans, and cabin pricing premiums (Economy vs Business vs First Class).
* **Automated Cancellations & Refunds**: Cancels flights with a 10% administration charge and logs mock refund transaction histories.
* **Dual Database Adaptability**: Features a Mongoose MongoDB layer, with a built-in *In-Memory Mock Database* fallback allowing instant offline runs if MongoDB is unavailable.
* **Admin Telemetry Dashboard**: Complete control center including revenue graphs (via Recharts) and live flight gate/status update controls.

---

## 🛠 Tech Stack

**Frontend**
* React.js (Vite template)
* Tailwind CSS (Premium glassmorphism and animations)
* Framer Motion (Transitions and modal animations)
* Recharts (Booking statistics graphs)
* Canvas Confetti (Celebration effects)

**Backend**
* Node.js & Express.js (MVC Architecture)
* JSON Web Tokens (JWT) & bcryptjs (Secure Auth session)
* Helmet & CORS (Security headers)
* Mongoose ODM (Data schema enforcement)

---

## 📂 Project Structure

```text
nextstop-booking/
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI lint and build workflow
├── client/                      # Vite + React Frontend SPA
│   ├── src/
│   │   ├── components/          # Shared components (Navbar, Footer, Toast alerts)
│   │   ├── context/             # React Session state and Toast notifications
│   │   ├── pages/               # Views (Home, Search, SeatMap, Checkout, Dashboard)
│   │   ├── App.jsx              # Routing configurations
│   │   └── index.css            # Custom CSS animations & Tailwind imports
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                      # Express + Mongoose Backend API
│   ├── config/                  # Database connections & local mock structures
│   ├── controllers/             # REST logic route handlers
│   ├── middleware/              # JWT authorization & centralized error handlers
│   ├── models/                  # Mongoose Schema Definitions
│   ├── routes/                  # Express Router modules
│   ├── scripts/                 # MongoDB Seeder scripts
│   └── server.js                # App entrypoint
├── package.json                 # Workspace execution configuration
└── README.md
```

---

## ⚙️ Installation & Running Locally

NextStop is configured to download dependencies and launch both servers concurrently.

### 1. Clone the repository
```bash
git clone https://github.com/manit-team/NextStop.git
cd NextStop
```

### 2. Configure Environment variables
Create a `.env` file under the `/server` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nextstop
JWT_SECRET=supersecretjwtkeyfornextstopairlinebookingsystem2026
JWT_EXPIRE=30d
NODE_ENV=development
```

### 3. Install dependencies
From the root workspace directory, run:
```bash
npm run install-all
```

### 4. Database Setup & Seeding (Optional)
If you have a running MongoDB instance, populate it with flight schemas, seats, routes, and schedules:
```bash
npm run seed --prefix server
```
*Note: If MongoDB is not running, NextStop automatically falls back to an interactive In-Memory Mock Database, allowing immediate sandbox evaluation.*

### 5. Launch the application
Run the development command in the root folder:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 📊 Database Entities (Mongoose Schemas)

NextStop models the relational schemas requested in the data dictionaries:

```mermaid
erDiagram
    USER ||--o{ BOOKING : places
    BOOKING ||--|{ PASSENGER_SEAT : contains
    FLIGHT_INSTANCE ||--o{ BOOKING : reserved-on
    FLIGHT_SCHEDULE ||--|{ FLIGHT_INSTANCE : schedules
    FLIGHT_ROUTE ||--|{ FLIGHT_SCHEDULE : uses
    AIRCRAFT ||--|{ FLIGHT_SCHEDULE : carries
    AIRCRAFT ||--|{ SEAT : contains
    SEAT_CLASS ||--|{ SEAT : categorizes
    SEAT_CLASS ||--|{ FARE : determines
```

* **User**: email, password_hash, first_name, last_name, phone, role.
* **Passenger**: first_name, last_name, passport_number, date_of_birth, gender, nationality.
* **Airport**: airport_code, airport_name, city, country, timezone.
* **FlightRoute**: source_airport_id, destination_airport_id, distance_km, estimated_duration_minutes.
* **FlightSchedule**: airline_id, route_id, aircraft_id, flight_number, departure_time, arrival_time, frequency.
* **FlightInstance**: schedule_id, flight_date, actual_departure, actual_arrival, status, gate_number.
* **Seat**: aircraft_id, class_id, seat_number, seat_row, seat_column, is_window, is_aisle, is_emergency_exit.
* **Booking**: user_id, pnr, booking_status, total_amount, currency, booking_date, passengers.
* **Refund**: booking_id, refund_amount, refund_method, refund_status, refund_transaction_id.

---

## 🛡 API Endpoints

### Authentication
* `POST /api/auth/register` - Create passenger accounts.
* `POST /api/auth/login` - Authenticate and return JWT token.
* `GET /api/auth/profile` - Fetch current user credentials [Protected].

### Flights & Route Queries
* `GET /api/flights/airports` - Retrieve source/destination selectors list.
* `GET /api/flights/search` - Fetch instances matching departure, destination, date query.
* `GET /api/flights/instance/:id` - Fetch flight instance details & real-time interactive seat occupancy.

### Bookings & Refunds
* `POST /api/bookings` - Submit passenger list, lock seats, generate PNR [Protected].
* `GET /api/bookings/my-bookings` - Fetch authenticated passenger ticket list [Protected].
* `POST /api/bookings/:id/cancel` - Process ticket cancellation and register 90% refund logs [Protected].

### Admin Console
* `GET /api/admin/stats` - Fetch total bookings, active flights, revenue values [Protected][Admin Only].
* `PUT /api/admin/flights/:id/status` - Change flight status triggers (Delayed, Boarding, Cancelled) and gates [Protected][Admin Only].

---

## 🖼 Screenshots Suggestion for Portfolio

When publishing this to GitHub, capture the following panels to showcase:
1. **Hero Landing Page**: Highlight the 3D aircraft slide design, trending destination selector tags, and smooth search inputs overlay.
2. **Interactive Seat Map**: Highlight the seat selector card detailing rows, emergency labels, color keys, and dynamic pricing calculations.
3. **Boarding Pass Ticket view**: Showcase the custom passenger dashboard displaying physical tickets with barcodes, departure timelines, and PNR details.
4. **Admin Panel Graphs**: Capture the telemetry cards and Recharts bar charts showing booking distributions.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## 👥 Contributors
* **Vatsal Vakharia** (Roll: 207)
* **Santosh Atediya** (Roll: 230)
* **Anshul Pratap Singh** (Roll: 253)
* **Manoj Balyan** (Roll: 142)

Submitted to: **Dr. Shikha Purwar** &mdash; Maulana Azad National Institute of Technology, Bhopal.
