const { Op } = require('sequelize');
const {
  FlightSchedule,
  FlightInstance,
  FlightRoute,
  Airport,
  Airline,
  Aircraft,
  Fare,
  SeatClass,
  Seat,
  BookingPassenger,
} = require('../models');
const ApiError = require('../utils/ApiError');

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function scheduleRunsOn(schedule, dateObj) {
  if (dateObj < new Date(schedule.valid_from) || dateObj > new Date(schedule.valid_until)) {
    return false;
  }
  const freq = (schedule.frequency || '').trim();
  if (!freq || /daily/i.test(freq)) return true;
  const dayName = WEEKDAYS[dateObj.getUTCDay()];
  return freq
    .split(',')
    .map((d) => d.trim().slice(0, 3))
    .some((d) => d.toLowerCase() === dayName.toLowerCase());
}

// Find the FlightInstance row for a schedule + date, creating it on the
// fly the first time it's requested (this is what makes a "schedule"
// become a concrete, bookable flight on a specific day).
async function getOrCreateInstance(scheduleId, flightDate) {
  let instance = await FlightInstance.findOne({
    where: { schedule_id: scheduleId, flight_date: flightDate },
  });
  if (!instance) {
    instance = await FlightInstance.create({
      schedule_id: scheduleId,
      flight_date: flightDate,
      status: 'scheduled',
    });
  }
  return instance;
}

async function getSeatAvailability(aircraftId, instanceId) {
  const seats = await Seat.findAll({ where: { aircraft_id: aircraftId } });
  const booked = await BookingPassenger.findAll({
    where: { instance_id: instanceId },
    attributes: ['seat_id'],
  });
  const bookedIds = new Set(booked.map((b) => b.seat_id));

  const byClass = {};
  for (const seat of seats) {
    if (!byClass[seat.class_id]) byClass[seat.class_id] = { total: 0, available: 0 };
    byClass[seat.class_id].total += 1;
    if (!bookedIds.has(seat.seat_id)) byClass[seat.class_id].available += 1;
  }
  return { byClass, bookedIds, totalSeats: seats.length };
}

async function searchFlights(req, res, next) {
  try {
    const { source, destination, date, class: classCode, airline_id } = req.query;
    if (!source || !destination || !date) {
      throw new ApiError(400, 'Source, destination and date are required to search flights.');
    }

    const sourceAirport = await Airport.findOne({ where: { airport_code: source.toUpperCase() } });
    const destAirport = await Airport.findOne({ where: { airport_code: destination.toUpperCase() } });
    if (!sourceAirport || !destAirport) {
      return res.json({ success: true, flights: [] });
    }

    const routes = await FlightRoute.findAll({
      where: {
        source_airport_id: sourceAirport.airport_id,
        destination_airport_id: destAirport.airport_id,
      },
    });
    if (routes.length === 0) {
      return res.json({ success: true, flights: [] });
    }

    const routeIds = routes.map((r) => r.route_id);
    const scheduleWhere = { route_id: { [Op.in]: routeIds } };
    if (airline_id) scheduleWhere.airline_id = airline_id;

    const schedules = await FlightSchedule.findAll({
      where: scheduleWhere,
      include: [
        { model: Airline },
        { model: Aircraft, as: 'Aircraft' },
        { model: FlightRoute, as: 'Route', include: [
          { model: Airport, as: 'SourceAirport' },
          { model: Airport, as: 'DestinationAirport' },
        ]},
        { model: Fare },
      ],
    });

    const flightDate = new Date(`${date}T00:00:00Z`);
    const results = [];

    for (const schedule of schedules) {
      if (!scheduleRunsOn(schedule, flightDate)) continue;

      const instance = await getOrCreateInstance(schedule.schedule_id, date);
      if (instance.status === 'cancelled') continue;

      const { byClass } = await getSeatAvailability(schedule.aircraft_id, instance.instance_id);

      const activeFares = schedule.Fares.filter(
        (f) => f.valid_from <= date && f.valid_until >= date
      );

      const classIds = [...new Set(activeFares.map((f) => f.class_id))];
      const seatClasses = await SeatClass.findAll({ where: { class_id: { [Op.in]: classIds } } });
      const classMap = Object.fromEntries(seatClasses.map((c) => [c.class_id, c]));

      let fareOptions = activeFares.map((f) => {
        const sc = classMap[f.class_id];
        const avail = byClass[f.class_id] || { total: 0, available: 0 };
        return {
          fare_id: f.fare_id,
          class_id: f.class_id,
          class_name: sc ? sc.class_name : 'Standard',
          class_code: sc ? sc.class_code : 'STD',
          price: Number(f.base_price) + Number(f.tax_amount),
          base_price: Number(f.base_price),
          tax_amount: Number(f.tax_amount),
          currency: f.currency,
          seats_available: avail.available,
          baggage_allowance_kg: sc ? sc.baggage_allowance_kg : null,
          meal_service: sc ? sc.meal_service : false,
        };
      });

      if (classCode) {
        fareOptions = fareOptions.filter(
          (f) => f.class_code.toLowerCase() === classCode.toLowerCase()
        );
        if (fareOptions.length === 0) continue;
      }

      if (fareOptions.every((f) => f.seats_available === 0)) continue;

      results.push({
        instance_id: instance.instance_id,
        schedule_id: schedule.schedule_id,
        flight_number: schedule.flight_number,
        flight_date: date,
        departure_time: schedule.departure_time,
        arrival_time: schedule.arrival_time,
        status: instance.status,
        gate_number: instance.gate_number,
        airline: {
          airline_id: schedule.Airline.airline_id,
          airline_name: schedule.Airline.airline_name,
          airline_code: schedule.Airline.airline_code,
        },
        aircraft: {
          aircraft_model: schedule.Aircraft.aircraft_model,
        },
        route: {
          duration_minutes: schedule.Route.estimated_duration_minutes,
          distance_km: schedule.Route.distance_km,
          source: {
            code: schedule.Route.SourceAirport.airport_code,
            city: schedule.Route.SourceAirport.city,
            name: schedule.Route.SourceAirport.airport_name,
          },
          destination: {
            code: schedule.Route.DestinationAirport.airport_code,
            city: schedule.Route.DestinationAirport.city,
            name: schedule.Route.DestinationAirport.airport_name,
          },
        },
        fares: fareOptions.sort((a, b) => a.price - b.price),
      });
    }

    results.sort((a, b) => a.departure_time.localeCompare(b.departure_time));
    res.json({ success: true, flights: results });
  } catch (err) {
    next(err);
  }
}

async function getSeatMap(req, res, next) {
  try {
    const { instanceId } = req.params;
    const { class_id } = req.query;

    const instance = await FlightInstance.findByPk(instanceId, {
      include: [{ model: FlightSchedule, as: 'Schedule' }],
    });
    if (!instance) throw new ApiError(404, 'Flight not found.');

    const aircraftId = instance.Schedule.aircraft_id;
    const where = { aircraft_id: aircraftId };
    if (class_id) where.class_id = class_id;

    const seats = await Seat.findAll({
      where,
      include: [{ model: SeatClass, as: 'SeatClass' }],
      order: [['seat_row', 'ASC'], ['seat_column', 'ASC']],
    });

    const booked = await BookingPassenger.findAll({
      where: { instance_id: instanceId },
      attributes: ['seat_id'],
    });
    const bookedIds = new Set(booked.map((b) => b.seat_id));

    const seatMap = seats.map((s) => ({
      seat_id: s.seat_id,
      seat_number: s.seat_number,
      seat_row: s.seat_row,
      seat_column: s.seat_column,
      is_window: s.is_window,
      is_aisle: s.is_aisle,
      is_emergency_exit: s.is_emergency_exit,
      class_id: s.class_id,
      class_name: s.SeatClass ? s.SeatClass.class_name : null,
      is_booked: bookedIds.has(s.seat_id),
    }));

    res.json({ success: true, seats: seatMap });
  } catch (err) {
    next(err);
  }
}

async function getFlightInstance(req, res, next) {
  try {
    const { instanceId } = req.params;
    const instance = await FlightInstance.findByPk(instanceId, {
      include: [{
        model: FlightSchedule,
        as: 'Schedule',
        include: [
          { model: Airline },
          { model: Aircraft, as: 'Aircraft' },
          { model: FlightRoute, as: 'Route', include: [
            { model: Airport, as: 'SourceAirport' },
            { model: Airport, as: 'DestinationAirport' },
          ]},
          { model: Fare },
        ],
      }],
    });
    if (!instance) throw new ApiError(404, 'Flight not found.');
    res.json({ success: true, instance });
  } catch (err) {
    next(err);
  }
}

module.exports = { searchFlights, getSeatMap, getFlightInstance, getOrCreateInstance };
