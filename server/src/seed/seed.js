require('dotenv').config();
const bcrypt = require('bcryptjs');
const {
  sequelize,
  User,
  Airport,
  Airline,
  Aircraft,
  FlightRoute,
  FlightSchedule,
  SeatClass,
  Fare,
} = require('../models');
const { generateSeatsForAircraft } = require('../utils/seatGenerator');
const logger = require('../utils/logger');

const VALID_FROM = '2026-01-01';
const VALID_UNTIL = '2026-12-31';

async function seed() {
  await sequelize.sync({ force: true });
  logger.info('Tables dropped & recreated.');

  // ---------------- Users ----------------
  const adminPasswordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10);
  await User.create({
    email: process.env.ADMIN_EMAIL || 'admin@nextstop.com',
    password_hash: adminPasswordHash,
    first_name: 'NextStop',
    last_name: 'Admin',
    role: 'admin',
  });

  const demoPasswordHash = await bcrypt.hash('Demo@123', 10);
  await User.create({
    email: 'demo@nextstop.com',
    password_hash: demoPasswordHash,
    first_name: 'Demo',
    last_name: 'Traveller',
    phone: '+1 555 0100',
    role: 'customer',
  });

  // ---------------- Seat classes ----------------
  const [eco, pec, bus] = await SeatClass.bulkCreate([
    { class_name: 'Economy', class_code: 'ECO', baggage_allowance_kg: 20, meal_service: true, priority_boarding: false, seat_pitch_inches: 30 },
    { class_name: 'Premium Economy', class_code: 'PEC', baggage_allowance_kg: 25, meal_service: true, priority_boarding: false, seat_pitch_inches: 34 },
    { class_name: 'Business', class_code: 'BUS', baggage_allowance_kg: 32, meal_service: true, priority_boarding: true, seat_pitch_inches: 40 },
  ], { returning: true });

  // ---------------- Airports ----------------
  const airportData = [
    { airport_code: 'DEL', airport_name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'India', timezone: 'Asia/Kolkata' },
    { airport_code: 'BOM', airport_name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', country: 'India', timezone: 'Asia/Kolkata' },
    { airport_code: 'DXB', airport_name: 'Dubai International Airport', city: 'Dubai', country: 'UAE', timezone: 'Asia/Dubai' },
    { airport_code: 'LHR', airport_name: 'Heathrow Airport', city: 'London', country: 'United Kingdom', timezone: 'Europe/London' },
    { airport_code: 'CDG', airport_name: 'Charles de Gaulle Airport', city: 'Paris', country: 'France', timezone: 'Europe/Paris' },
    { airport_code: 'JFK', airport_name: 'John F. Kennedy International Airport', city: 'New York', country: 'USA', timezone: 'America/New_York' },
    { airport_code: 'NRT', airport_name: 'Narita International Airport', city: 'Tokyo', country: 'Japan', timezone: 'Asia/Tokyo' },
    { airport_code: 'SIN', airport_name: 'Singapore Changi Airport', city: 'Singapore', country: 'Singapore', timezone: 'Asia/Singapore' },
  ];
  const airports = await Airport.bulkCreate(airportData, { returning: true });
  const byCode = Object.fromEntries(airports.map((a) => [a.airport_code, a]));

  // ---------------- Airlines ----------------
  const airlineData = [
    { airline_code: 'AI', airline_name: 'Air India', country: 'India', contact_info: 'support@airindia.example' },
    { airline_code: 'UK', airline_name: 'Vistara', country: 'India', contact_info: 'support@vistara.example' },
    { airline_code: 'TK', airline_name: 'Turkish Airlines', country: 'Turkey', contact_info: 'support@turkishairlines.example' },
    { airline_code: 'BA', airline_name: 'British Airways', country: 'United Kingdom', contact_info: 'support@britishairways.example' },
  ];
  const airlines = await Airline.bulkCreate(airlineData, { returning: true });
  const airlineByCode = Object.fromEntries(airlines.map((a) => [a.airline_code, a]));

  // ---------------- Aircraft ----------------
  const aircraftSpecs = [
    { airline_code: 'AI', model: 'Boeing 787-9', reg: 'VT-ANI', total_seats: 246 },
    { airline_code: 'UK', model: 'Airbus A320neo', reg: 'VT-TNA', total_seats: 180 },
    { airline_code: 'TK', model: 'Airbus A330-300', reg: 'TC-JOA', total_seats: 282 },
    { airline_code: 'BA', model: 'Boeing 777-300ER', reg: 'G-STBA', total_seats: 300 },
  ];
  const aircraftList = [];
  for (const spec of aircraftSpecs) {
    const aircraft = await Aircraft.create({
      airline_id: airlineByCode[spec.airline_code].airline_id,
      aircraft_model: spec.model,
      registration_number: spec.reg,
      total_seats: spec.total_seats,
    });
    await generateSeatsForAircraft(aircraft.aircraft_id, spec.total_seats);
    aircraftList.push(aircraft);
  }
  const aircraftByReg = Object.fromEntries(aircraftList.map((a) => [a.registration_number, a]));

  // ---------------- Routes ----------------
  const routePairs = [
    ['DEL', 'DXB', 2194, 195],
    ['DXB', 'DEL', 2194, 195],
    ['DEL', 'LHR', 6704, 525],
    ['LHR', 'DEL', 6704, 525],
    ['DEL', 'CDG', 6588, 510],
    ['CDG', 'DEL', 6588, 510],
    ['DEL', 'NRT', 5837, 420],
    ['NRT', 'DEL', 5837, 420],
    ['BOM', 'DXB', 1929, 185],
    ['DXB', 'BOM', 1929, 185],
    ['DEL', 'SIN', 3845, 320],
    ['SIN', 'DEL', 3845, 320],
    ['JFK', 'LHR', 5556, 435],
    ['LHR', 'JFK', 5556, 435],
  ];
  const routes = [];
  for (const [src, dst, dist, dur] of routePairs) {
    const route = await FlightRoute.create({
      source_airport_id: byCode[src].airport_id,
      destination_airport_id: byCode[dst].airport_id,
      distance_km: dist,
      estimated_duration_minutes: dur,
    });
    routes.push({ src, dst, route });
  }
  const routeByPair = Object.fromEntries(routes.map((r) => [`${r.src}-${r.dst}`, r.route]));

  // ---------------- Schedules + Fares ----------------
  const fareMatrix = (multiplier = 1) => ([
    { class_id: eco.class_id, base_price: Math.round(180 * multiplier), tax_amount: Math.round(35 * multiplier) },
    { class_id: pec.class_id, base_price: Math.round(340 * multiplier), tax_amount: Math.round(55 * multiplier) },
    { class_id: bus.class_id, base_price: Math.round(820 * multiplier), tax_amount: Math.round(95 * multiplier) },
  ]);

  const scheduleSpecs = [
    { airline: 'AI', pair: 'DEL-DXB', reg: 'VT-ANI', flight: 'AI901', dep: '02:30:00', arr: '05:15:00', mult: 1.0 },
    { airline: 'AI', pair: 'DXB-DEL', reg: 'VT-ANI', flight: 'AI902', dep: '07:00:00', arr: '11:45:00', mult: 1.0 },
    { airline: 'UK', pair: 'DEL-LHR', reg: 'VT-TNA', flight: 'UK17', dep: '03:15:00', arr: '08:30:00', mult: 2.4 },
    { airline: 'UK', pair: 'LHR-DEL', reg: 'VT-TNA', flight: 'UK18', dep: '21:55:00', arr: '11:20:00', mult: 2.4 },
    { airline: 'TK', pair: 'DEL-CDG', reg: 'TC-JOA', flight: 'TK716', dep: '04:50:00', arr: '11:40:00', mult: 2.2 },
    { airline: 'TK', pair: 'CDG-DEL', reg: 'TC-JOA', flight: 'TK717', dep: '13:30:00', arr: '01:10:00', mult: 2.2 },
    { airline: 'AI', pair: 'DEL-NRT', reg: 'VT-ANI', flight: 'AI306', dep: '23:50:00', arr: '11:30:00', mult: 2.0 },
    { airline: 'AI', pair: 'NRT-DEL', reg: 'VT-ANI', flight: 'AI307', dep: '13:25:00', arr: '20:00:00', mult: 2.0 },
    { airline: 'UK', pair: 'BOM-DXB', reg: 'VT-TNA', flight: 'UK941', dep: '09:10:00', arr: '11:00:00', mult: 0.9 },
    { airline: 'UK', pair: 'DXB-BOM', reg: 'VT-TNA', flight: 'UK942', dep: '13:30:00', arr: '17:45:00', mult: 0.9 },
    { airline: 'AI', pair: 'DEL-SIN', reg: 'VT-ANI', flight: 'AI381', dep: '10:20:00', arr: '17:05:00', mult: 1.6 },
    { airline: 'AI', pair: 'SIN-DEL', reg: 'VT-ANI', flight: 'AI380', dep: '23:55:00', arr: '03:40:00', mult: 1.6 },
    { airline: 'BA', pair: 'JFK-LHR', reg: 'G-STBA', flight: 'BA178', dep: '19:30:00', arr: '07:05:00', mult: 1.8 },
    { airline: 'BA', pair: 'LHR-JFK', reg: 'G-STBA', flight: 'BA177', dep: '11:15:00', arr: '14:20:00', mult: 1.8 },
  ];

  for (const s of scheduleSpecs) {
    const schedule = await FlightSchedule.create({
      airline_id: airlineByCode[s.airline].airline_id,
      route_id: routeByPair[s.pair].route_id,
      aircraft_id: aircraftByReg[s.reg].aircraft_id,
      flight_number: s.flight,
      departure_time: s.dep,
      arrival_time: s.arr,
      frequency: 'Daily',
      valid_from: VALID_FROM,
      valid_until: VALID_UNTIL,
    });

    const fares = fareMatrix(s.mult).map((f) => ({
      ...f,
      schedule_id: schedule.schedule_id,
      currency: 'USD',
      valid_from: VALID_FROM,
      valid_until: VALID_UNTIL,
    }));
    await Fare.bulkCreate(fares);
  }

  logger.info('Seed data created successfully.');
  logger.info(`Admin login -> email: ${process.env.ADMIN_EMAIL || 'admin@nextstop.com'} / password: ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);
  logger.info('Demo customer login -> email: demo@nextstop.com / password: Demo@123');
}

seed()
  .then(() => {
    logger.info('Done.');
    process.exit(0);
  })
  .catch((err) => {
    logger.error('Seeding failed:', err);
    process.exit(1);
  });
