// In-memory Mock Database for NextStop when MongoDB is unavailable

const mockDb = {
  users: [
    {
      _id: "u1",
      email: "supriyachaurasiya101@gmail.com",
      password_hash: "$2a$10$xI0LeQSmV7CER/cNhpSu8uD1F794D64y3B/e1yh87aB3kdgTMt./u", // 1503
      first_name: "System",
      last_name: "Administrator",
      phone: "+15550199",
      role: "admin",
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      _id: "u2",
      email: "passenger@nextstop.com",
      password_hash: "$2a$10$.s0F0yMyCv5fZE7b6mlHruWPwh8Dcg/5gOjwDqo/2XKxfUwrQaCs.", // passenger123
      first_name: "Alex",
      last_name: "Johnson",
      phone: "+15550188",
      role: "passenger",
      created_at: new Date(),
      updated_at: new Date()
    }
  ],
  passengers: [],
  airlines: [
    { _id: "al1", airline_code: "TK", airline_name: "Turkish Airlines", country: "Turkey", contact_info: "info@turkishairlines.com" },
    { _id: "al2", airline_code: "UK", airline_name: "Vistara", country: "India", contact_info: "support@airvistara.com" },
    { _id: "al3", airline_code: "AI", airline_name: "Air India", country: "India", contact_info: "contactus@airindia.in" },
    { _id: "al4", airline_code: "BA", airline_name: "British Airways", country: "United Kingdom", contact_info: "relations@britishairways.com" }
  ],
  airports: [
    { _id: "ap1", airport_code: "JFK", airport_name: "John F. Kennedy International Airport", city: "New York", country: "United States", timezone: "EST" },
    { _id: "ap2", airport_code: "LHR", airport_name: "London Heathrow Airport", city: "London", country: "United Kingdom", timezone: "GMT" },
    { _id: "ap3", airport_code: "HND", airport_name: "Haneda Airport", city: "Tokyo", country: "Japan", timezone: "JST" },
    { _id: "ap4", airport_code: "CDG", airport_name: "Charles de Gaulle Airport", city: "Paris", country: "France", timezone: "CET" },
    { _id: "ap5", airport_code: "DXB", airport_name: "Dubai International Airport", city: "Dubai", country: "United Arab Emirates", timezone: "GST" },
    { _id: "ap6", airport_code: "DEL", airport_name: "Indira Gandhi International Airport", city: "New Delhi", country: "India", timezone: "IST" },
    { _id: "ap7", airport_code: "GOI", airport_name: "Manohar International Airport", city: "Goa", country: "India", timezone: "IST" },
    { _id: "ap8", airport_code: "COK", airport_name: "Cochin International Airport", city: "Kochi", country: "India", timezone: "IST" },
    { _id: "ap9", airport_code: "KUU", airport_name: "Bhuntar Airport", city: "Kullu-Manali", country: "India", timezone: "IST" },
    { _id: "ap10", airport_code: "SXR", airport_name: "Srinagar International Airport", city: "Srinagar", country: "India", timezone: "IST" },
    { _id: "ap11", airport_code: "IXB", airport_name: "Bagdogra Airport", city: "Siliguri", country: "India", timezone: "IST" },
    { _id: "ap12", airport_code: "JAI", airport_name: "Jaipur International Airport", city: "Jaipur", country: "India", timezone: "IST" },
    { _id: "ap13", airport_code: "BLR", airport_name: "Kempegowda International Airport", city: "Bengaluru", country: "India", timezone: "IST" },
    { _id: "ap14", airport_code: "IXZ", airport_name: "Veer Savarkar International Airport", city: "Port Blair", country: "India", timezone: "IST" },
    { _id: "ap15", airport_code: "BKK", airport_name: "Suvarnabhumi Airport", city: "Bangkok", country: "Thailand", timezone: "ICT" },
    { _id: "ap16", airport_code: "MLE", airport_name: "Velana International Airport", city: "Male", country: "Maldives", timezone: "MVT" },
    { _id: "ap17", airport_code: "DPS", airport_name: "Ngurah Rai International Airport", city: "Denpasar", country: "Indonesia", timezone: "WITA" }
  ],
  aircrafts: [],
  flightRoutes: [],
  flightSchedules: [],
  flightInstances: [],
  seatClasses: [
    { _id: "sc1", class_name: "Economy Class", class_code: "EC", baggage_allowance_kg: 23, meal_service: true, priority_boarding: false, seat_pitch_inches: 31 },
    { _id: "sc2", class_name: "Business Class", class_code: "BU", baggage_allowance_kg: 32, meal_service: true, priority_boarding: true, seat_pitch_inches: 45 },
    { _id: "sc3", class_name: "First Class", class_code: "FI", baggage_allowance_kg: 40, meal_service: true, priority_boarding: true, seat_pitch_inches: 80 }
  ],
  fares: [],
  seats: [],
  bookings: [],
  refunds: []
  ,rescheduleRequests: []
};

// Seed Aircrafts
mockDb.aircrafts = [
  { _id: "ac1", airline_id: "al1", aircraft_model: "Boeing 777-300ER", registration_number: "TC-JJY", total_seats: 30 },
  { _id: "ac2", airline_id: "al2", aircraft_model: "Boeing 787-9 Dreamliner", registration_number: "VT-TSD", total_seats: 30 },
  { _id: "ac3", airline_id: "al3", aircraft_model: "Airbus A350-900", registration_number: "VT-ALN", total_seats: 30 },
  { _id: "ac4", airline_id: "al4", aircraft_model: "Boeing 777-200", registration_number: "G-YMMO", total_seats: 30 }
];

// Seed FlightRoutes
mockDb.flightRoutes = [
  { _id: "fr1", source_airport_id: "ap1", destination_airport_id: "ap2", distance_km: 5585, estimated_duration_minutes: 420 }, // JFK to LHR
  { _id: "fr2", source_airport_id: "ap2", destination_airport_id: "ap1", distance_km: 5585, estimated_duration_minutes: 480 }, // LHR to JFK
  
  { _id: "fr3", source_airport_id: "ap1", destination_airport_id: "ap4", distance_km: 5837, estimated_duration_minutes: 435 }, // JFK to CDG
  { _id: "fr4", source_airport_id: "ap4", destination_airport_id: "ap1", distance_km: 5837, estimated_duration_minutes: 495 }, // CDG to JFK

  { _id: "fr5", source_airport_id: "ap2", destination_airport_id: "ap5", distance_km: 5461, estimated_duration_minutes: 405 }, // LHR to DXB
  { _id: "fr6", source_airport_id: "ap5", destination_airport_id: "ap2", distance_km: 5461, estimated_duration_minutes: 440 }, // DXB to LHR

  { _id: "fr7", source_airport_id: "ap2", destination_airport_id: "ap3", distance_km: 9553, estimated_duration_minutes: 715 }, // LHR to HND
  { _id: "fr8", source_airport_id: "ap3", destination_airport_id: "ap2", distance_km: 9553, estimated_duration_minutes: 760 }  // HND to LHR
];

// Seed FlightSchedules
mockDb.flightSchedules = [
  { _id: "fs1", airline_id: "al1", route_id: "fr1", aircraft_id: "ac1", flight_number: "TK101", departure_time: "08:30", arrival_time: "20:30", frequency: "Daily", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
  { _id: "fs2", airline_id: "al2", route_id: "fr3", aircraft_id: "ac2", flight_number: "UK201", departure_time: "14:15", arrival_time: "21:30", frequency: "Daily", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
  { _id: "fs3", airline_id: "al3", route_id: "fr5", aircraft_id: "ac3", flight_number: "AI301", departure_time: "20:45", arrival_time: "07:30", frequency: "Daily", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
  { _id: "fs4", airline_id: "al4", route_id: "fr7", aircraft_id: "ac4", flight_number: "BA401", departure_time: "11:00", arrival_time: "14:55", frequency: "Daily", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") }
];

const featuredDestinations = [
  { airportId: "ap7", routeId: "fr9", scheduleId: "fs5", duration: 150, airlineId: "al2", aircraftId: "ac2", number: "UK205", departure: "07:30", arrival: "10:00" },
  { airportId: "ap8", routeId: "fr10", scheduleId: "fs6", duration: 190, airlineId: "al3", aircraftId: "ac3", number: "AI305", departure: "09:00", arrival: "12:10" },
  { airportId: "ap9", routeId: "fr11", scheduleId: "fs7", duration: 80, airlineId: "al2", aircraftId: "ac2", number: "UK207", departure: "06:45", arrival: "08:05" },
  { airportId: "ap10", routeId: "fr12", scheduleId: "fs8", duration: 95, airlineId: "al3", aircraftId: "ac3", number: "AI308", departure: "13:00", arrival: "14:35" },
  { airportId: "ap11", routeId: "fr13", scheduleId: "fs9", duration: 125, airlineId: "al2", aircraftId: "ac2", number: "UK209", departure: "10:15", arrival: "12:20" },
  { airportId: "ap12", routeId: "fr14", scheduleId: "fs10", duration: 55, airlineId: "al3", aircraftId: "ac3", number: "AI310", departure: "15:30", arrival: "16:25" },
  { airportId: "ap13", routeId: "fr15", scheduleId: "fs11", duration: 170, airlineId: "al2", aircraftId: "ac2", number: "UK211", departure: "18:00", arrival: "20:50" },
  { airportId: "ap14", routeId: "fr16", scheduleId: "fs12", duration: 165, airlineId: "al3", aircraftId: "ac3", number: "AI312", departure: "08:15", arrival: "11:00" },
  { airportId: "ap15", routeId: "fr17", scheduleId: "fs13", duration: 250, airlineId: "al1", aircraftId: "ac1", number: "TK313", departure: "21:00", arrival: "01:10" },
  { airportId: "ap16", routeId: "fr18", scheduleId: "fs14", duration: 270, airlineId: "al3", aircraftId: "ac3", number: "AI314", departure: "22:00", arrival: "02:30" },
  { airportId: "ap17", routeId: "fr19", scheduleId: "fs15", duration: 360, airlineId: "al1", aircraftId: "ac1", number: "TK315", departure: "20:00", arrival: "04:00" }
];

featuredDestinations.forEach(destination => {
  mockDb.flightRoutes.push({ _id: destination.routeId, source_airport_id: "ap6", destination_airport_id: destination.airportId, distance_km: destination.duration * 8, estimated_duration_minutes: destination.duration });
  mockDb.flightSchedules.push({ _id: destination.scheduleId, airline_id: destination.airlineId, route_id: destination.routeId, aircraft_id: destination.aircraftId, flight_number: destination.number, departure_time: destination.departure, arrival_time: destination.arrival, frequency: "Daily", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") });
});

const alternateFeaturedSchedules = featuredDestinations.map((destination, index) => ({
  _id: `fs${16 + index}`,
  airline_id: index % 2 === 0 ? "al3" : "al2",
  route_id: destination.routeId,
  aircraft_id: index % 2 === 0 ? "ac3" : "ac2",
  flight_number: `${index % 2 === 0 ? "AI" : "UK"}${320 + index}`,
  departure_time: `${String(16 + (index % 6)).padStart(2, "0")}:30`,
  arrival_time: `${String((18 + (index % 6)) % 24).padStart(2, "0")}:${index % 2 === 0 ? "45" : "15"}`,
  frequency: "Daily",
  valid_from: new Date("2026-01-01"),
  valid_until: new Date("2026-12-31")
}));

mockDb.flightSchedules.push(...alternateFeaturedSchedules);

const existingMockRouteKeys = new Set(mockDb.flightRoutes.map(route => `${route.source_airport_id}-${route.destination_airport_id}`));
const allAirportCodes = mockDb.airports.map(airport => airport._id);
const generatedMockSchedules = [];

allAirportCodes.forEach((sourceAirportId, sourceIndex) => {
  allAirportCodes.forEach((destinationAirportId, destinationIndex) => {
    if (sourceAirportId === destinationAirportId || existingMockRouteKeys.has(`${sourceAirportId}-${destinationAirportId}`)) return;

    const routeId = `fr-auto-${sourceIndex}-${destinationIndex}`;
    const duration = 70 + Math.abs(destinationIndex - sourceIndex) * 35;
    mockDb.flightRoutes.push({
      _id: routeId,
      source_airport_id: sourceAirportId,
      destination_airport_id: destinationAirportId,
      distance_km: duration * 8,
      estimated_duration_minutes: duration
    });

    [0, 1].forEach(optionIndex => {
      const scheduleIndex = generatedMockSchedules.length;
      generatedMockSchedules.push({
        _id: `fs-auto-${sourceIndex}-${destinationIndex}-${optionIndex}`,
        airline_id: optionIndex === 0 ? "al2" : "al3",
        route_id: routeId,
        aircraft_id: optionIndex === 0 ? "ac2" : "ac3",
        flight_number: `${optionIndex === 0 ? "UK" : "AI"}${400 + scheduleIndex}`,
        departure_time: optionIndex === 0 ? "08:00" : "18:30",
        arrival_time: optionIndex === 0 ? "10:00" : "20:30",
        frequency: "Daily",
        valid_from: new Date("2026-01-01"),
        valid_until: new Date("2026-12-31")
      });
    });
  });
});

mockDb.flightSchedules.push(...generatedMockSchedules);

// Seed Fares
mockDb.fares = [
  // TK101 Fares
  { _id: "f1", schedule_id: "fs1", class_id: "sc1", base_price: 450, tax_amount: 95, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
  { _id: "f2", schedule_id: "fs1", class_id: "sc2", base_price: 1200, tax_amount: 180, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
  { _id: "f3", schedule_id: "fs1", class_id: "sc3", base_price: 3200, tax_amount: 450, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
  
  // UK201 Fares
  { _id: "f4", schedule_id: "fs2", class_id: "sc1", base_price: 380, tax_amount: 80, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
  { _id: "f5", schedule_id: "fs2", class_id: "sc2", base_price: 1050, tax_amount: 150, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },

  // AI301 Fares
  { _id: "f6", schedule_id: "fs3", class_id: "sc1", base_price: 520, tax_amount: 110, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
  { _id: "f7", schedule_id: "fs3", class_id: "sc2", base_price: 1400, tax_amount: 220, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },

  // BA401 Fares
  { _id: "f8", schedule_id: "fs4", class_id: "sc1", base_price: 680, tax_amount: 140, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
  { _id: "f9", schedule_id: "fs4", class_id: "sc2", base_price: 1950, tax_amount: 310, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
  { _id: "f10", schedule_id: "fs4", class_id: "sc3", base_price: 4500, tax_amount: 600, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") }
];

featuredDestinations.forEach((destination, index) => {
  mockDb.fares.push(
    { _id: `f${11 + index * 2}`, schedule_id: destination.scheduleId, class_id: "sc1", base_price: 180 + index * 35, tax_amount: 45 + index * 8, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
    { _id: `f${12 + index * 2}`, schedule_id: destination.scheduleId, class_id: "sc2", base_price: 520 + index * 80, tax_amount: 90 + index * 12, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") }
  );
});

alternateFeaturedSchedules.forEach((schedule, index) => {
  mockDb.fares.push(
    { _id: `f${33 + index * 2}`, schedule_id: schedule._id, class_id: "sc1", base_price: 210 + index * 35, tax_amount: 50 + index * 8, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
    { _id: `f${34 + index * 2}`, schedule_id: schedule._id, class_id: "sc2", base_price: 580 + index * 80, tax_amount: 100 + index * 12, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") }
  );
});

generatedMockSchedules.forEach((schedule, index) => {
  mockDb.fares.push(
    { _id: `f-auto-${index}-ec`, schedule_id: schedule._id, class_id: "sc1", base_price: 240, tax_amount: 55, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") },
    { _id: `f-auto-${index}-bu`, schedule_id: schedule._id, class_id: "sc2", base_price: 640, tax_amount: 105, currency: "USD", valid_from: new Date("2026-01-01"), valid_until: new Date("2026-12-31") }
  );
});

// Seed Seats for each aircraft (30 seats: 12 Economy, 12 Business, 6 First Class)
const classes = ["sc1", "sc2", "sc3"]; // sc1: Economy, sc2: Business, sc3: First
const rowLabels = { sc1: ["15", "16"], sc2: ["5", "6"], sc3: ["1"] };
const cols = ["A", "B", "C", "D", "E", "F"];

let seatIdCounter = 1;
mockDb.aircrafts.forEach(aircraft => {
  // First Class: Row 1, Columns A to F
  cols.forEach(col => {
    mockDb.seats.push({
      _id: `se-${seatIdCounter++}`,
      aircraft_id: aircraft._id,
      class_id: "sc3",
      seat_number: `1${col}`,
      seat_row: "1",
      seat_column: col,
      is_window: col === "A" || col === "F",
      is_aisle: col === "C" || col === "D",
      is_emergency_exit: false
    });
  });

  // Business Class: Rows 5 and 6, Columns A to F
  ["5", "6"].forEach(row => {
    cols.forEach(col => {
      mockDb.seats.push({
        _id: `se-${seatIdCounter++}`,
        aircraft_id: aircraft._id,
        class_id: "sc2",
        seat_number: `${row}${col}`,
        seat_row: row,
        seat_column: col,
        is_window: col === "A" || col === "F",
        is_aisle: col === "C" || col === "D",
        is_emergency_exit: false
      });
    });
  });

  // Economy Class: Rows 15 and 16, Columns A to F
  ["15", "16"].forEach(row => {
    cols.forEach(col => {
      mockDb.seats.push({
        _id: `se-${seatIdCounter++}`,
        aircraft_id: aircraft._id,
        class_id: "sc1",
        seat_number: `${row}${col}`,
        seat_row: row,
        seat_column: col,
        is_window: col === "A" || col === "F",
        is_aisle: col === "C" || col === "D",
        is_emergency_exit: row === "15" // Row 15 is emergency exit
      });
    });
  });
});

// Seed Flight Instances (Generate instances for today, tomorrow, and past 3 days)
const today = new Date();
today.setHours(0, 0, 0, 0);

let instanceIdCounter = 1;
const dateOffsets = [-3, -2, -1, 0, 1, 2, 3, 4, 5];

dateOffsets.forEach(offset => {
  const fDate = new Date(today);
  fDate.setDate(today.getDate() + offset);

  mockDb.flightSchedules.forEach(schedule => {
    const isTodayOrFuture = offset >= 0;
    const status = offset === 0 ? "Boarding" : offset < 0 ? "Arrived" : "Scheduled";

    mockDb.flightInstances.push({
      _id: `fi-${instanceIdCounter++}`,
      schedule_id: schedule._id,
      flight_date: new Date(fDate),
      actual_departure: offset < 0 ? new Date(fDate) : null,
      actual_arrival: offset < 0 ? new Date(fDate) : null,
      status: status,
      gate_number: `Gate B${Math.floor(Math.random() * 20) + 1}`,
      created_at: new Date(),
      updated_at: new Date()
    });
  });
});

module.exports = mockDb;
