const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// User Schema
const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  phone: { type: String },
  role: { type: String, enum: ['passenger', 'admin'], default: 'passenger' }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Passenger Schema
const PassengerSchema = new Schema({
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  passport_number: { type: String, required: true },
  date_of_birth: { type: Date, required: true },
  gender: { type: String, required: true },
  nationality: { type: String, required: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Airline Schema
const AirlineSchema = new Schema({
  airline_code: { type: String, required: true, unique: true },
  airline_name: { type: String, required: true },
  country: { type: String, required: true },
  contact_info: { type: String }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Airport Schema
const AirportSchema = new Schema({
  airport_code: { type: String, required: true, unique: true },
  airport_name: { type: String, required: true },
  city: { type: String, required: true },
  country: { type: String, required: true },
  timezone: { type: String, required: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Aircraft Schema
const AircraftSchema = new Schema({
  airline_id: { type: Schema.Types.ObjectId, ref: 'Airline', required: true },
  aircraft_model: { type: String, required: true },
  registration_number: { type: String, required: true },
  total_seats: { type: Number, required: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// FlightRoute Schema
const FlightRouteSchema = new Schema({
  source_airport_id: { type: Schema.Types.ObjectId, ref: 'Airport', required: true },
  destination_airport_id: { type: Schema.Types.ObjectId, ref: 'Airport', required: true },
  distance_km: { type: Number, required: true },
  estimated_duration_minutes: { type: Number, required: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// FlightSchedule Schema
const FlightScheduleSchema = new Schema({
  airline_id: { type: Schema.Types.ObjectId, ref: 'Airline', required: true },
  route_id: { type: Schema.Types.ObjectId, ref: 'FlightRoute', required: true },
  aircraft_id: { type: Schema.Types.ObjectId, ref: 'Aircraft', required: true },
  flight_number: { type: String, required: true },
  departure_time: { type: String, required: true }, // Format HH:MM
  arrival_time: { type: String, required: true }, // Format HH:MM
  frequency: { type: String, required: true }, // e.g. Daily, Weekly, Mon-Wed-Fri
  valid_from: { type: Date, required: true },
  valid_until: { type: Date, required: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// FlightInstance Schema
const FlightInstanceSchema = new Schema({
  schedule_id: { type: Schema.Types.ObjectId, ref: 'FlightSchedule', required: true },
  flight_date: { type: Date, required: true },
  actual_departure: { type: Date },
  actual_arrival: { type: Date },
  status: { type: String, enum: ['Scheduled', 'Delayed', 'Boarding', 'Departed', 'Arrived', 'Cancelled'], default: 'Scheduled' },
  gate_number: { type: String }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// SeatClass Schema
const SeatClassSchema = new Schema({
  class_name: { type: String, required: true }, // e.g., Economy, Business, First Class
  class_code: { type: String, required: true }, // e.g., EC, BU, FI
  baggage_allowance_kg: { type: Number, required: true },
  meal_service: { type: Boolean, default: false },
  priority_boarding: { type: Boolean, default: false },
  seat_pitch_inches: { type: Number }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Fare Schema
const FareSchema = new Schema({
  schedule_id: { type: Schema.Types.ObjectId, ref: 'FlightSchedule', required: true },
  class_id: { type: Schema.Types.ObjectId, ref: 'SeatClass', required: true },
  base_price: { type: Number, required: true },
  tax_amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  valid_from: { type: Date },
  valid_until: { type: Date }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Seat Schema
const SeatSchema = new Schema({
  aircraft_id: { type: Schema.Types.ObjectId, ref: 'Aircraft', required: true },
  class_id: { type: Schema.Types.ObjectId, ref: 'SeatClass', required: true },
  seat_number: { type: String, required: true },
  seat_row: { type: String, required: true },
  seat_column: { type: String, required: true },
  is_window: { type: Boolean, default: false },
  is_aisle: { type: Boolean, default: false },
  is_emergency_exit: { type: Boolean, default: false }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Booking Schema
const BookingSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  pnr: { type: String, required: true, unique: true },
  booking_status: { type: String, enum: ['Confirmed', 'Cancelled'], default: 'Confirmed' },
  total_amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  booking_date: { type: Date, default: Date.now },
  passengers: [{
    passenger_id: { type: Schema.Types.ObjectId, ref: 'Passenger', required: true },
    seat_id: { type: Schema.Types.ObjectId, ref: 'Seat', required: true }
  }],
  flight_instance_id: { type: Schema.Types.ObjectId, ref: 'FlightInstance', required: true },
  class_id: { type: Schema.Types.ObjectId, ref: 'SeatClass', required: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Refund Schema
const RefundSchema = new Schema({
  booking_id: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
  refund_amount: { type: Number, required: true },
  refund_method: { type: String, default: 'Original Payment Method' },
  refund_status: { type: String, enum: ['Pending', 'Processed', 'Failed'], default: 'Pending' },
  refund_transaction_id: { type: String, required: true },
  processed_by: { type: Schema.Types.ObjectId, ref: 'User' },
  processed_at: { type: Date }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const RescheduleRequestSchema = new Schema({
  booking_id: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  requested_date: { type: Date, required: true },
  requested_from: { type: String, required: true },
  requested_to: { type: String, required: true },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  reviewed_by: { type: Schema.Types.ObjectId, ref: 'User' },
  reviewed_at: { type: Date }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = {
  User: mongoose.model('User', UserSchema),
  Passenger: mongoose.model('Passenger', PassengerSchema),
  Airline: mongoose.model('Airline', AirlineSchema),
  Airport: mongoose.model('Airport', AirportSchema),
  Aircraft: mongoose.model('Aircraft', AircraftSchema),
  FlightRoute: mongoose.model('FlightRoute', FlightRouteSchema),
  FlightSchedule: mongoose.model('FlightSchedule', FlightScheduleSchema),
  FlightInstance: mongoose.model('FlightInstance', FlightInstanceSchema),
  SeatClass: mongoose.model('SeatClass', SeatClassSchema),
  Fare: mongoose.model('Fare', FareSchema),
  Seat: mongoose.model('Seat', SeatSchema),
  Booking: mongoose.model('Booking', BookingSchema),
  Refund: mongoose.model('Refund', RefundSchema),
  RescheduleRequest: mongoose.model('RescheduleRequest', RescheduleRequestSchema)
};
