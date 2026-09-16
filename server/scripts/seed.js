require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const {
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
  Refund
} = require('../models/Schemas');

const seedData = async () => {
  try {
    // Force set local mongodb URI if not provided
    process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nextstop';
    
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('[Seeder]: Connected to MongoDB...');

    // Clear existing collections
    console.log('[Seeder]: Clearing old data...');
    await Promise.all([
      User.deleteMany({}),
      Passenger.deleteMany({}),
      Airline.deleteMany({}),
      Airport.deleteMany({}),
      Aircraft.deleteMany({}),
      FlightRoute.deleteMany({}),
      FlightSchedule.deleteMany({}),
      FlightInstance.deleteMany({}),
      SeatClass.deleteMany({}),
      Fare.deleteMany({}),
      Seat.deleteMany({}),
      Booking.deleteMany({}),
      Refund.deleteMany({})
    ]);

    console.log('[Seeder]: Creating system users...');
    const adminUser = await User.create({
      email: 'supriyachaurasiya101@gmail.com',
      password_hash: '$2a$10$xI0LeQSmV7CER/cNhpSu8uD1F794D64y3B/e1yh87aB3kdgTMt./u', // 1503
      first_name: 'System',
      last_name: 'Administrator',
      phone: '+15550199',
      role: 'admin'
    });

    const standardUser = await User.create({
      email: 'passenger@nextstop.com',
      password_hash: '$2a$10$.s0F0yMyCv5fZE7b6mlHruWPwh8Dcg/5gOjwDqo/2XKxfUwrQaCs.', // passenger123
      first_name: 'Alex',
      last_name: 'Johnson',
      phone: '+15550188',
      role: 'passenger'
    });

    console.log('[Seeder]: Seeding Seat Classes...');
    const economyClass = await SeatClass.create({
      class_name: 'Economy Class',
      class_code: 'EC',
      baggage_allowance_kg: 23,
      meal_service: true,
      priority_boarding: false,
      seat_pitch_inches: 31
    });

    const businessClass = await SeatClass.create({
      class_name: 'Business Class',
      class_code: 'BU',
      baggage_allowance_kg: 32,
      meal_service: true,
      priority_boarding: true,
      seat_pitch_inches: 45
    });

    const firstClass = await SeatClass.create({
      class_name: 'First Class',
      class_code: 'FI',
      baggage_allowance_kg: 40,
      meal_service: true,
      priority_boarding: true,
      seat_pitch_inches: 80
    });

    console.log('[Seeder]: Seeding Airlines...');
    const airlines = await Airline.create([
      { airline_code: 'TK', airline_name: 'Turkish Airlines', country: 'Turkey', contact_info: 'info@turkishairlines.com' },
      { airline_code: 'UK', airline_name: 'Vistara', country: 'India', contact_info: 'support@airvistara.com' },
      { airline_code: 'AI', airline_name: 'Air India', country: 'India', contact_info: 'contactus@airindia.in' },
      { airline_code: 'BA', airline_name: 'British Airways', country: 'United Kingdom', contact_info: 'relations@britishairways.com' }
    ]);

    console.log('[Seeder]: Seeding Airports...');
    const airports = await Airport.create([
      { airport_code: 'JFK', airport_name: 'John F. Kennedy International Airport', city: 'New York', country: 'United States', timezone: 'EST' },
      { airport_code: 'LHR', airport_name: 'London Heathrow Airport', city: 'London', country: 'United Kingdom', timezone: 'GMT' },
      { airport_code: 'HND', airport_name: 'Haneda Airport', city: 'Tokyo', country: 'Japan', timezone: 'JST' },
      { airport_code: 'CDG', airport_name: 'Charles de Gaulle Airport', city: 'Paris', country: 'France', timezone: 'CET' },
      { airport_code: 'DXB', airport_name: 'Dubai International Airport', city: 'Dubai', country: 'United Arab Emirates', timezone: 'GST' },
      { airport_code: 'DEL', airport_name: 'Indira Gandhi International Airport', city: 'New Delhi', country: 'India', timezone: 'IST' },
      { airport_code: 'GOI', airport_name: 'Manohar International Airport', city: 'Goa', country: 'India', timezone: 'IST' },
      { airport_code: 'COK', airport_name: 'Cochin International Airport', city: 'Kochi', country: 'India', timezone: 'IST' },
      { airport_code: 'KUU', airport_name: 'Bhuntar Airport', city: 'Kullu-Manali', country: 'India', timezone: 'IST' },
      { airport_code: 'SXR', airport_name: 'Srinagar International Airport', city: 'Srinagar', country: 'India', timezone: 'IST' },
      { airport_code: 'IXB', airport_name: 'Bagdogra Airport', city: 'Siliguri', country: 'India', timezone: 'IST' },
      { airport_code: 'JAI', airport_name: 'Jaipur International Airport', city: 'Jaipur', country: 'India', timezone: 'IST' },
      { airport_code: 'BLR', airport_name: 'Kempegowda International Airport', city: 'Bengaluru', country: 'India', timezone: 'IST' },
      { airport_code: 'IXZ', airport_name: 'Veer Savarkar International Airport', city: 'Port Blair', country: 'India', timezone: 'IST' },
      { airport_code: 'BKK', airport_name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand', timezone: 'ICT' },
      { airport_code: 'MLE', airport_name: 'Velana International Airport', city: 'Male', country: 'Maldives', timezone: 'MVT' },
      { airport_code: 'DPS', airport_name: 'Ngurah Rai International Airport', city: 'Denpasar', country: 'Indonesia', timezone: 'WITA' }
    ]);

    console.log('[Seeder]: Seeding Aircrafts...');
    const aircrafts = await Aircraft.create([
      { airline_id: airlines[0]._id, aircraft_model: 'Boeing 777-300ER', registration_number: 'TC-JJY', total_seats: 30 },
      { airline_id: airlines[1]._id, aircraft_model: 'Boeing 787-9 Dreamliner', registration_number: 'VT-TSD', total_seats: 30 },
      { airline_id: airlines[2]._id, aircraft_model: 'Airbus A350-900', registration_number: 'VT-ALN', total_seats: 30 },
      { airline_id: airlines[3]._id, aircraft_model: 'Boeing 777-200', registration_number: 'G-YMMO', total_seats: 30 }
    ]);

    console.log('[Seeder]: Seeding Seat Layout...');
    const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
    for (const aircraft of aircrafts) {
      // First Class: Row 1
      for (const col of cols) {
        await Seat.create({
          aircraft_id: aircraft._id,
          class_id: firstClass._id,
          seat_number: `1${col}`,
          seat_row: '1',
          seat_column: col,
          is_window: col === 'A' || col === 'F',
          is_aisle: col === 'C' || col === 'D',
          is_emergency_exit: false
        });
      }

      // Business Class: Rows 5, 6
      for (const row of ['5', '6']) {
        for (const col of cols) {
          await Seat.create({
            aircraft_id: aircraft._id,
            class_id: businessClass._id,
            seat_number: `${row}${col}`,
            seat_row: row,
            seat_column: col,
            is_window: col === 'A' || col === 'F',
            is_aisle: col === 'C' || col === 'D',
            is_emergency_exit: false
          });
        }
      }

      // Economy Class: Rows 15, 16
      for (const row of ['15', '16']) {
        for (const col of cols) {
          await Seat.create({
            aircraft_id: aircraft._id,
            class_id: economyClass._id,
            seat_number: `${row}${col}`,
            seat_row: row,
            seat_column: col,
            is_window: col === 'A' || col === 'F',
            is_aisle: col === 'C' || col === 'D',
            is_emergency_exit: row === '15'
          });
        }
      }
    }

    console.log('[Seeder]: Seeding Flight Routes...');
    const routes = await FlightRoute.create([
      { source_airport_id: airports[0]._id, destination_airport_id: airports[1]._id, distance_km: 5585, estimated_duration_minutes: 420 }, // JFK -> LHR
      { source_airport_id: airports[1]._id, destination_airport_id: airports[0]._id, distance_km: 5585, estimated_duration_minutes: 480 }, // LHR -> JFK
      { source_airport_id: airports[0]._id, destination_airport_id: airports[3]._id, distance_km: 5837, estimated_duration_minutes: 435 }, // JFK -> CDG
      { source_airport_id: airports[3]._id, destination_airport_id: airports[0]._id, distance_km: 5837, estimated_duration_minutes: 495 }, // CDG -> JFK
      { source_airport_id: airports[1]._id, destination_airport_id: airports[4]._id, distance_km: 5461, estimated_duration_minutes: 405 }, // LHR -> DXB
      { source_airport_id: airports[4]._id, destination_airport_id: airports[1]._id, distance_km: 5461, estimated_duration_minutes: 440 },  // DXB -> LHR
      { source_airport_id: airports[5]._id, destination_airport_id: airports[6]._id, distance_km: 1000, estimated_duration_minutes: 150 }, // DEL -> GOI
      { source_airport_id: airports[5]._id, destination_airport_id: airports[7]._id, distance_km: 2100, estimated_duration_minutes: 190 }, // DEL -> COK
      { source_airport_id: airports[5]._id, destination_airport_id: airports[8]._id, distance_km: 500, estimated_duration_minutes: 80 }, // DEL -> KUU
      { source_airport_id: airports[5]._id, destination_airport_id: airports[9]._id, distance_km: 650, estimated_duration_minutes: 95 }, // DEL -> SXR
      { source_airport_id: airports[5]._id, destination_airport_id: airports[10]._id, distance_km: 1100, estimated_duration_minutes: 125 }, // DEL -> IXB
      { source_airport_id: airports[5]._id, destination_airport_id: airports[11]._id, distance_km: 240, estimated_duration_minutes: 55 }, // DEL -> JAI
      { source_airport_id: airports[5]._id, destination_airport_id: airports[12]._id, distance_km: 1750, estimated_duration_minutes: 170 }, // DEL -> BLR
      { source_airport_id: airports[5]._id, destination_airport_id: airports[13]._id, distance_km: 2500, estimated_duration_minutes: 165 }, // DEL -> IXZ
      { source_airport_id: airports[5]._id, destination_airport_id: airports[14]._id, distance_km: 2900, estimated_duration_minutes: 250 }, // DEL -> BKK
      { source_airport_id: airports[5]._id, destination_airport_id: airports[15]._id, distance_km: 2750, estimated_duration_minutes: 270 }, // DEL -> MLE
      { source_airport_id: airports[5]._id, destination_airport_id: airports[16]._id, distance_km: 4500, estimated_duration_minutes: 360 } // DEL -> DPS
    ]);

    console.log('[Seeder]: Seeding Flight Schedules...');
    const schedules = await FlightSchedule.create([
      { airline_id: airlines[0]._id, route_id: routes[0]._id, aircraft_id: aircrafts[0]._id, flight_number: 'TK101', departure_time: '08:30', arrival_time: '20:30', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[1]._id, route_id: routes[2]._id, aircraft_id: aircrafts[1]._id, flight_number: 'UK201', departure_time: '14:15', arrival_time: '21:30', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[2]._id, route_id: routes[4]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI301', departure_time: '20:45', arrival_time: '07:30', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') }
    ]);

    const featuredSchedules = await FlightSchedule.create([
      { airline_id: airlines[1]._id, route_id: routes[6]._id, aircraft_id: aircrafts[1]._id, flight_number: 'UK205', departure_time: '07:30', arrival_time: '10:00', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[2]._id, route_id: routes[7]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI305', departure_time: '09:00', arrival_time: '12:10', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[1]._id, route_id: routes[8]._id, aircraft_id: aircrafts[1]._id, flight_number: 'UK207', departure_time: '06:45', arrival_time: '08:05', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[2]._id, route_id: routes[9]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI308', departure_time: '13:00', arrival_time: '14:35', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[1]._id, route_id: routes[10]._id, aircraft_id: aircrafts[1]._id, flight_number: 'UK209', departure_time: '10:15', arrival_time: '12:20', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[2]._id, route_id: routes[11]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI310', departure_time: '15:30', arrival_time: '16:25', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[1]._id, route_id: routes[12]._id, aircraft_id: aircrafts[1]._id, flight_number: 'UK211', departure_time: '18:00', arrival_time: '20:50', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[2]._id, route_id: routes[13]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI312', departure_time: '08:15', arrival_time: '11:00', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[0]._id, route_id: routes[14]._id, aircraft_id: aircrafts[0]._id, flight_number: 'TK313', departure_time: '21:00', arrival_time: '01:10', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[2]._id, route_id: routes[15]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI314', departure_time: '22:00', arrival_time: '02:30', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[0]._id, route_id: routes[16]._id, aircraft_id: aircrafts[0]._id, flight_number: 'TK315', departure_time: '20:00', arrival_time: '04:00', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') }
    ]);

    const additionalFeaturedSchedules = await FlightSchedule.create([
      { airline_id: airlines[2]._id, route_id: routes[6]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI320', departure_time: '16:30', arrival_time: '19:15', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[1]._id, route_id: routes[7]._id, aircraft_id: aircrafts[1]._id, flight_number: 'UK321', departure_time: '17:30', arrival_time: '20:45', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[2]._id, route_id: routes[8]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI322', departure_time: '18:30', arrival_time: '19:50', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[1]._id, route_id: routes[9]._id, aircraft_id: aircrafts[1]._id, flight_number: 'UK323', departure_time: '19:30', arrival_time: '21:05', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[2]._id, route_id: routes[10]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI324', departure_time: '16:45', arrival_time: '18:50', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[1]._id, route_id: routes[11]._id, aircraft_id: aircrafts[1]._id, flight_number: 'UK325', departure_time: '18:15', arrival_time: '19:10', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[2]._id, route_id: routes[12]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI326', departure_time: '20:30', arrival_time: '23:20', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[1]._id, route_id: routes[13]._id, aircraft_id: aircrafts[1]._id, flight_number: 'UK327', departure_time: '17:15', arrival_time: '20:00', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[2]._id, route_id: routes[14]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI328', departure_time: '15:00', arrival_time: '19:10', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[1]._id, route_id: routes[15]._id, aircraft_id: aircrafts[1]._id, flight_number: 'UK329', departure_time: '16:00', arrival_time: '20:30', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') },
      { airline_id: airlines[2]._id, route_id: routes[16]._id, aircraft_id: aircrafts[2]._id, flight_number: 'AI330', departure_time: '14:30', arrival_time: '22:30', frequency: 'Daily', valid_from: new Date('2026-01-01'), valid_until: new Date('2026-12-31') }
    ]);
    schedules.push(...featuredSchedules);
    schedules.push(...additionalFeaturedSchedules);
    featuredSchedules.push(...additionalFeaturedSchedules);

    const existingRouteKeys = new Set(routes.map(route => `${route.source_airport_id}-${route.destination_airport_id}`));
    const generatedRouteData = [];
    const airportsByIndex = airports.map((airport, index) => ({ airport, index }));

    airportsByIndex.forEach(({ airport: sourceAirport, index: sourceIndex }) => {
      airportsByIndex.forEach(({ airport: destinationAirport, index: destinationIndex }) => {
        const routeKey = `${sourceAirport._id}-${destinationAirport._id}`;
        if (sourceAirport._id.equals(destinationAirport._id) || existingRouteKeys.has(routeKey)) return;

        generatedRouteData.push({
          source_airport_id: sourceAirport._id,
          destination_airport_id: destinationAirport._id,
          distance_km: (70 + Math.abs(destinationIndex - sourceIndex) * 35) * 8,
          estimated_duration_minutes: 70 + Math.abs(destinationIndex - sourceIndex) * 35
        });
      });
    });

    const generatedRoutes = await FlightRoute.create(generatedRouteData);
    routes.push(...generatedRoutes);

    const generatedScheduleData = [];
    generatedRoutes.forEach((route, routeIndex) => {
      [
        { airline_id: airlines[1]._id, aircraft_id: aircrafts[1]._id, code: 'UK', departure: '08:00', arrival: '10:00' },
        { airline_id: airlines[2]._id, aircraft_id: aircrafts[2]._id, code: 'AI', departure: '18:30', arrival: '20:30' }
      ].forEach((option, optionIndex) => {
        generatedScheduleData.push({
          airline_id: option.airline_id,
          route_id: route._id,
          aircraft_id: option.aircraft_id,
          flight_number: `${option.code}${400 + routeIndex * 2 + optionIndex}`,
          departure_time: option.departure,
          arrival_time: option.arrival,
          frequency: 'Daily',
          valid_from: new Date('2026-01-01'),
          valid_until: new Date('2026-12-31')
        });
      });
    });

    const generatedSchedules = await FlightSchedule.create(generatedScheduleData);
    schedules.push(...generatedSchedules);

    console.log('[Seeder]: Seeding Fares...');
    await Fare.create([
      // TK101
      { schedule_id: schedules[0]._id, class_id: economyClass._id, base_price: 450, tax_amount: 95 },
      { schedule_id: schedules[0]._id, class_id: businessClass._id, base_price: 1200, tax_amount: 180 },
      { schedule_id: schedules[0]._id, class_id: firstClass._id, base_price: 3200, tax_amount: 450 },

      // UK201
      { schedule_id: schedules[1]._id, class_id: economyClass._id, base_price: 380, tax_amount: 80 },
      { schedule_id: schedules[1]._id, class_id: businessClass._id, base_price: 1050, tax_amount: 150 },

      // AI301
      { schedule_id: schedules[2]._id, class_id: economyClass._id, base_price: 520, tax_amount: 110 },
      { schedule_id: schedules[2]._id, class_id: businessClass._id, base_price: 1400, tax_amount: 220 }
    ]);

    await Fare.create(featuredSchedules.flatMap((schedule, index) => [
      { schedule_id: schedule._id, class_id: economyClass._id, base_price: 180 + index * 35, tax_amount: 45 + index * 8 },
      { schedule_id: schedule._id, class_id: businessClass._id, base_price: 520 + index * 80, tax_amount: 90 + index * 12 }
    ]));

    await Fare.create(generatedSchedules.flatMap(schedule => [
      { schedule_id: schedule._id, class_id: economyClass._id, base_price: 240, tax_amount: 55 },
      { schedule_id: schedule._id, class_id: businessClass._id, base_price: 640, tax_amount: 105 }
    ]));

    console.log('[Seeder]: Seeding Flight Instances...');
    const today = new Date();
    today.setHours(0,0,0,0);
    const dateOffsets = [-2, -1, 0, 1, 2, 3];

    for (const offset of dateOffsets) {
      const fDate = new Date(today);
      fDate.setDate(today.getDate() + offset);

      for (const schedule of schedules) {
        const isPast = offset < 0;
        await FlightInstance.create({
          schedule_id: schedule._id,
          flight_date: fDate,
          status: isPast ? 'Arrived' : offset === 0 ? 'Boarding' : 'Scheduled',
          gate_number: `Gate B${Math.floor(Math.random() * 15) + 1}`,
          actual_departure: isPast ? fDate : null,
          actual_arrival: isPast ? fDate : null
        });
      }
    }

    console.log('[Seeder]: Seeding completed successfully!');
    mongoose.connection.close();
  } catch (error) {
    console.error(`[Seeder Error]: ${error.message}`);
    console.error(error.stack);
    mongoose.connection.close();
  }
};

seedData();
