const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = require('./User')(sequelize, DataTypes);
const Passenger = require('./Passenger')(sequelize, DataTypes);
const Airline = require('./Airline')(sequelize, DataTypes);
const Airport = require('./Airport')(sequelize, DataTypes);
const Aircraft = require('./Aircraft')(sequelize, DataTypes);
const FlightRoute = require('./FlightRoute')(sequelize, DataTypes);
const FlightSchedule = require('./FlightSchedule')(sequelize, DataTypes);
const FlightInstance = require('./FlightInstance')(sequelize, DataTypes);
const SeatClass = require('./SeatClass')(sequelize, DataTypes);
const Fare = require('./Fare')(sequelize, DataTypes);
const Seat = require('./Seat')(sequelize, DataTypes);
const Booking = require('./Booking')(sequelize, DataTypes);
const BookingPassenger = require('./BookingPassenger')(sequelize, DataTypes);
const Payment = require('./Payment')(sequelize, DataTypes);
const Cancellation = require('./Cancellation')(sequelize, DataTypes);
const Refund = require('./Refund')(sequelize, DataTypes);

// ---------------------------------------------------------------------
// Associations
// ---------------------------------------------------------------------

// User <-> Passenger (passengers saved/managed by a user account)
User.hasMany(Passenger, { foreignKey: 'user_id' });
Passenger.belongsTo(User, { foreignKey: 'user_id' });

// Airline <-> Aircraft
Airline.hasMany(Aircraft, { foreignKey: 'airline_id' });
Aircraft.belongsTo(Airline, { foreignKey: 'airline_id' });

// Airport <-> FlightRoute (source / destination)
Airport.hasMany(FlightRoute, { foreignKey: 'source_airport_id', as: 'RoutesFrom' });
Airport.hasMany(FlightRoute, { foreignKey: 'destination_airport_id', as: 'RoutesTo' });
FlightRoute.belongsTo(Airport, { foreignKey: 'source_airport_id', as: 'SourceAirport' });
FlightRoute.belongsTo(Airport, { foreignKey: 'destination_airport_id', as: 'DestinationAirport' });

// Airline / Route / Aircraft -> FlightSchedule
Airline.hasMany(FlightSchedule, { foreignKey: 'airline_id' });
FlightSchedule.belongsTo(Airline, { foreignKey: 'airline_id' });

FlightRoute.hasMany(FlightSchedule, { foreignKey: 'route_id' });
FlightSchedule.belongsTo(FlightRoute, { foreignKey: 'route_id', as: 'Route' });

Aircraft.hasMany(FlightSchedule, { foreignKey: 'aircraft_id' });
FlightSchedule.belongsTo(Aircraft, { foreignKey: 'aircraft_id', as: 'Aircraft' });

// FlightSchedule -> FlightInstance (a specific date's departure of a schedule)
FlightSchedule.hasMany(FlightInstance, { foreignKey: 'schedule_id' });
FlightInstance.belongsTo(FlightSchedule, { foreignKey: 'schedule_id', as: 'Schedule' });

// FlightSchedule -> Fare, SeatClass -> Fare
FlightSchedule.hasMany(Fare, { foreignKey: 'schedule_id' });
Fare.belongsTo(FlightSchedule, { foreignKey: 'schedule_id' });

SeatClass.hasMany(Fare, { foreignKey: 'class_id' });
Fare.belongsTo(SeatClass, { foreignKey: 'class_id', as: 'SeatClass' });

// Aircraft -> Seat, SeatClass -> Seat
Aircraft.hasMany(Seat, { foreignKey: 'aircraft_id' });
Seat.belongsTo(Aircraft, { foreignKey: 'aircraft_id' });

SeatClass.hasMany(Seat, { foreignKey: 'class_id' });
Seat.belongsTo(SeatClass, { foreignKey: 'class_id', as: 'SeatClass' });

// User -> Booking
User.hasMany(Booking, { foreignKey: 'user_id' });
Booking.belongsTo(User, { foreignKey: 'user_id' });

// Booking <-> BookingPassenger (and its relations)
Booking.hasMany(BookingPassenger, { foreignKey: 'booking_id', as: 'Segments' });
BookingPassenger.belongsTo(Booking, { foreignKey: 'booking_id' });

Passenger.hasMany(BookingPassenger, { foreignKey: 'passenger_id' });
BookingPassenger.belongsTo(Passenger, { foreignKey: 'passenger_id', as: 'Passenger' });

FlightInstance.hasMany(BookingPassenger, { foreignKey: 'instance_id' });
BookingPassenger.belongsTo(FlightInstance, { foreignKey: 'instance_id', as: 'FlightInstance' });

Seat.hasMany(BookingPassenger, { foreignKey: 'seat_id' });
BookingPassenger.belongsTo(Seat, { foreignKey: 'seat_id', as: 'Seat' });

SeatClass.hasMany(BookingPassenger, { foreignKey: 'class_id' });
BookingPassenger.belongsTo(SeatClass, { foreignKey: 'class_id', as: 'SeatClass' });

Fare.hasMany(BookingPassenger, { foreignKey: 'fare_id' });
BookingPassenger.belongsTo(Fare, { foreignKey: 'fare_id', as: 'Fare' });

// Booking -> Payment
Booking.hasOne(Payment, { foreignKey: 'booking_id' });
Payment.belongsTo(Booking, { foreignKey: 'booking_id' });

// Booking -> Cancellation -> Refund
Booking.hasOne(Cancellation, { foreignKey: 'booking_id' });
Cancellation.belongsTo(Booking, { foreignKey: 'booking_id' });
User.hasMany(Cancellation, { foreignKey: 'cancelled_by' });
Cancellation.belongsTo(User, { foreignKey: 'cancelled_by', as: 'CancelledByUser' });

Cancellation.hasOne(Refund, { foreignKey: 'cancellation_id' });
Refund.belongsTo(Cancellation, { foreignKey: 'cancellation_id' });
Payment.hasOne(Refund, { foreignKey: 'payment_id' });
Refund.belongsTo(Payment, { foreignKey: 'payment_id' });

module.exports = {
  sequelize,
  User,
  Passenger,
  Airline,
  Airport,
  Aircraft,
  FlightRoute,
  FlightSchedule,
  FlightInstance,
  SeatClass,
  Fare,
  Seat,
  Booking,
  BookingPassenger,
  Payment,
  Cancellation,
  Refund,
};
