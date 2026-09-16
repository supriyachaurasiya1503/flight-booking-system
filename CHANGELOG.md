# Changelog

All notable changes to the **NextStop Airline Booking System** project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-06-27

### Added
- Root workspace settings with concurrently package orchestrators.
- REST API Express backend implementing secure JWT session verification, Helmet controls, and CORS configs.
- Mongoose entity schemas (Users, Passengers, Airlines, Airports, Aircrafts, FlightRoutes, FlightSchedules, FlightInstances, SeatClasses, Fares, Seats, Bookings, Refunds).
- Fallback in-memory database configuration file permitting interactive offline navigation.
- Database seeder script to inject mock datasets directly.
- Frontend React SPA including Framer Motion transitions, Lucide React icon packs, and Tailwind CSS.
- High-fidelity Landing Page with plane illustrations, faqs dropdown accordions, popular airline carousels, and visited places grids.
- Split screen user authentication card layouts.
- Dynamic ticket route filtering list dashboards.
- Aisle-separated aircraft Seat Maps supporting interactive click bindings.
- Multi-passenger detail checkout forms with confetti splash successes.
- Admin dashboard telemetry charts reporting revenue and ticket totals.
