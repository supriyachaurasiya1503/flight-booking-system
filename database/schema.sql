-- =====================================================================
-- NextStop - Airline Booking System
-- Reference SQL schema (matches the project's Data Dictionary).
-- This file is informational only — Sequelize (in server/src/models)
-- creates these tables automatically on first run via sync().
-- You can also run this file by hand against an empty MySQL database
-- if you prefer to manage the schema yourself.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS nextstop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nextstop;

-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  user_id        INT AUTO_INCREMENT PRIMARY KEY,
  email          VARCHAR(190) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  first_name     VARCHAR(100) NOT NULL,
  last_name      VARCHAR(100) NOT NULL,
  phone          VARCHAR(30),
  role           ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS passengers (
  passenger_id    INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NOT NULL,
  first_name      VARCHAR(100) NOT NULL,
  last_name       VARCHAR(100) NOT NULL,
  passport_number VARCHAR(50),
  date_of_birth   DATE,
  gender          ENUM('male','female','other'),
  nationality     VARCHAR(80),
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS airlines (
  airline_id   INT AUTO_INCREMENT PRIMARY KEY,
  airline_code VARCHAR(10) NOT NULL UNIQUE,
  airline_name VARCHAR(150) NOT NULL,
  country      VARCHAR(80),
  contact_info VARCHAR(150),
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS airports (
  airport_id   INT AUTO_INCREMENT PRIMARY KEY,
  airport_code VARCHAR(10) NOT NULL UNIQUE,
  airport_name VARCHAR(150) NOT NULL,
  city         VARCHAR(100) NOT NULL,
  country      VARCHAR(80) NOT NULL,
  timezone     VARCHAR(60),
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS aircraft (
  aircraft_id         INT AUTO_INCREMENT PRIMARY KEY,
  airline_id          INT NOT NULL,
  aircraft_model      VARCHAR(100) NOT NULL,
  registration_number VARCHAR(30) NOT NULL UNIQUE,
  total_seats         INT NOT NULL,
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (airline_id) REFERENCES airlines(airline_id)
);

CREATE TABLE IF NOT EXISTS flight_routes (
  route_id                INT AUTO_INCREMENT PRIMARY KEY,
  source_airport_id       INT NOT NULL,
  destination_airport_id  INT NOT NULL,
  distance_km             DECIMAL(8,2),
  estimated_duration_minutes INT,
  created_at              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (source_airport_id) REFERENCES airports(airport_id),
  FOREIGN KEY (destination_airport_id) REFERENCES airports(airport_id)
);

CREATE TABLE IF NOT EXISTS flight_schedules (
  schedule_id    INT AUTO_INCREMENT PRIMARY KEY,
  airline_id     INT NOT NULL,
  route_id       INT NOT NULL,
  aircraft_id    INT NOT NULL,
  flight_number  VARCHAR(10) NOT NULL,
  departure_time TIME NOT NULL,
  arrival_time   TIME NOT NULL,
  frequency      VARCHAR(100) NOT NULL,
  valid_from     DATE NOT NULL,
  valid_until    DATE NOT NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (airline_id) REFERENCES airlines(airline_id),
  FOREIGN KEY (route_id) REFERENCES flight_routes(route_id),
  FOREIGN KEY (aircraft_id) REFERENCES aircraft(aircraft_id)
);

CREATE TABLE IF NOT EXISTS flight_instances (
  instance_id      INT AUTO_INCREMENT PRIMARY KEY,
  schedule_id      INT NOT NULL,
  flight_date      DATE NOT NULL,
  actual_departure DATETIME,
  actual_arrival   DATETIME,
  status           ENUM('scheduled','delayed','departed','arrived','cancelled') NOT NULL DEFAULT 'scheduled',
  gate_number      VARCHAR(10),
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (schedule_id) REFERENCES flight_schedules(schedule_id),
  UNIQUE KEY uniq_schedule_date (schedule_id, flight_date)
);

CREATE TABLE IF NOT EXISTS seat_classes (
  class_id            INT AUTO_INCREMENT PRIMARY KEY,
  class_name          VARCHAR(50) NOT NULL,
  class_code          VARCHAR(10) NOT NULL UNIQUE,
  baggage_allowance_kg INT,
  meal_service        BOOLEAN DEFAULT FALSE,
  priority_boarding   BOOLEAN DEFAULT FALSE,
  seat_pitch_inches   INT,
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fares (
  fare_id     INT AUTO_INCREMENT PRIMARY KEY,
  schedule_id INT NOT NULL,
  class_id    INT NOT NULL,
  base_price  DECIMAL(10,2) NOT NULL,
  tax_amount  DECIMAL(10,2) NOT NULL DEFAULT 0,
  currency    VARCHAR(10) NOT NULL DEFAULT 'USD',
  valid_from  DATE NOT NULL,
  valid_until DATE NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (schedule_id) REFERENCES flight_schedules(schedule_id),
  FOREIGN KEY (class_id) REFERENCES seat_classes(class_id)
);

CREATE TABLE IF NOT EXISTS seats (
  seat_id          INT AUTO_INCREMENT PRIMARY KEY,
  aircraft_id      INT NOT NULL,
  class_id         INT NOT NULL,
  seat_number      VARCHAR(10) NOT NULL,
  seat_row         VARCHAR(5) NOT NULL,
  seat_column      VARCHAR(5) NOT NULL,
  is_window        BOOLEAN DEFAULT FALSE,
  is_aisle         BOOLEAN DEFAULT FALSE,
  is_emergency_exit BOOLEAN DEFAULT FALSE,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (aircraft_id) REFERENCES aircraft(aircraft_id),
  FOREIGN KEY (class_id) REFERENCES seat_classes(class_id),
  UNIQUE KEY uniq_aircraft_seat (aircraft_id, seat_number)
);

CREATE TABLE IF NOT EXISTS bookings (
  booking_id     INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  pnr            VARCHAR(10) NOT NULL UNIQUE,
  booking_status ENUM('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
  total_amount   DECIMAL(10,2) NOT NULL,
  currency       VARCHAR(10) NOT NULL DEFAULT 'USD',
  booking_date   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Junction table: which passenger sits in which seat, on which flight
-- instance, in which fare class, for a given booking.
CREATE TABLE IF NOT EXISTS booking_passengers (
  booking_passenger_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id  INT NOT NULL,
  passenger_id INT NOT NULL,
  instance_id INT NOT NULL,
  seat_id     INT NOT NULL,
  class_id    INT NOT NULL,
  fare_id     INT NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE,
  FOREIGN KEY (passenger_id) REFERENCES passengers(passenger_id),
  FOREIGN KEY (instance_id) REFERENCES flight_instances(instance_id),
  FOREIGN KEY (seat_id) REFERENCES seats(seat_id),
  FOREIGN KEY (class_id) REFERENCES seat_classes(class_id),
  FOREIGN KEY (fare_id) REFERENCES fares(fare_id),
  UNIQUE KEY uniq_instance_seat (instance_id, seat_id)
);

CREATE TABLE IF NOT EXISTS payments (
  payment_id     INT AUTO_INCREMENT PRIMARY KEY,
  booking_id     INT NOT NULL,
  amount         DECIMAL(10,2) NOT NULL,
  currency       VARCHAR(10) NOT NULL DEFAULT 'USD',
  payment_method VARCHAR(40) NOT NULL,
  payment_status ENUM('pending','success','failed','refunded') NOT NULL DEFAULT 'pending',
  transaction_id VARCHAR(60) NOT NULL UNIQUE,
  paid_at        DATETIME,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
);

CREATE TABLE IF NOT EXISTS cancellations (
  cancellation_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id   INT NOT NULL,
  reason       VARCHAR(255),
  cancelled_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cancelled_by INT NOT NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(booking_id),
  FOREIGN KEY (cancelled_by) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS refunds (
  refund_id           INT AUTO_INCREMENT PRIMARY KEY,
  cancellation_id     INT NOT NULL,
  payment_id          INT NOT NULL,
  refund_amount       DECIMAL(10,2) NOT NULL,
  refund_method       VARCHAR(40) NOT NULL,
  refund_status       ENUM('pending','processed','failed') NOT NULL DEFAULT 'pending',
  refund_transaction_id VARCHAR(60),
  processed_by         INT,
  processed_at         DATETIME,
  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cancellation_id) REFERENCES cancellations(cancellation_id),
  FOREIGN KEY (payment_id) REFERENCES payments(payment_id),
  FOREIGN KEY (processed_by) REFERENCES users(user_id)
);
