const { Op } = require('sequelize');
const {
  sequelize,
  Airport,
  Airline,
  Aircraft,
  FlightRoute,
  FlightSchedule,
  FlightInstance,
  SeatClass,
  Fare,
  Booking,
  Payment,
  User,
} = require('../models');
const { generateSeatsForAircraft } = require('../utils/seatGenerator');
const { bookingIncludes } = require('./bookingController');
const ApiError = require('../utils/ApiError');

// ----------------------------- Dashboard -----------------------------

async function getDashboardStats(req, res, next) {
  try {
    const [userCount, bookingCount, flightCount, airlineCount] = await Promise.all([
      User.count({ where: { role: 'customer' } }),
      Booking.count(),
      FlightSchedule.count(),
      Airline.count(),
    ]);

    const revenue = await Payment.sum('amount', { where: { payment_status: 'success' } });
    const recentBookings = await Booking.findAll({
      order: [['created_at', 'DESC']],
      limit: 5,
      include: [{ model: User, attributes: ['first_name', 'last_name', 'email'] }],
    });

    res.json({
      success: true,
      stats: {
        userCount,
        bookingCount,
        flightCount,
        airlineCount,
        revenue: revenue || 0,
      },
      recentBookings,
    });
  } catch (err) {
    next(err);
  }
}

// ----------------------------- Airports -----------------------------

async function createAirport(req, res, next) {
  try {
    const airport = await Airport.create(req.body);
    res.status(201).json({ success: true, airport });
  } catch (err) {
    next(err);
  }
}

async function updateAirport(req, res, next) {
  try {
    const airport = await Airport.findByPk(req.params.id);
    if (!airport) throw new ApiError(404, 'Airport not found.');
    await airport.update(req.body);
    res.json({ success: true, airport });
  } catch (err) {
    next(err);
  }
}

async function deleteAirport(req, res, next) {
  try {
    const airport = await Airport.findByPk(req.params.id);
    if (!airport) throw new ApiError(404, 'Airport not found.');
    await airport.destroy();
    res.json({ success: true, message: 'Airport removed.' });
  } catch (err) {
    next(err);
  }
}

// ----------------------------- Airlines -----------------------------

async function createAirline(req, res, next) {
  try {
    const airline = await Airline.create(req.body);
    res.status(201).json({ success: true, airline });
  } catch (err) {
    next(err);
  }
}

async function updateAirline(req, res, next) {
  try {
    const airline = await Airline.findByPk(req.params.id);
    if (!airline) throw new ApiError(404, 'Airline not found.');
    await airline.update(req.body);
    res.json({ success: true, airline });
  } catch (err) {
    next(err);
  }
}

async function deleteAirline(req, res, next) {
  try {
    const airline = await Airline.findByPk(req.params.id);
    if (!airline) throw new ApiError(404, 'Airline not found.');
    await airline.destroy();
    res.json({ success: true, message: 'Airline removed.' });
  } catch (err) {
    next(err);
  }
}

// ----------------------------- Aircraft -----------------------------

async function listAircraft(req, res, next) {
  try {
    const aircraft = await Aircraft.findAll({ include: [{ model: Airline }] });
    res.json({ success: true, aircraft });
  } catch (err) {
    next(err);
  }
}

async function createAircraft(req, res, next) {
  try {
    const aircraft = await Aircraft.create(req.body);
    const seatsCreated = await generateSeatsForAircraft(aircraft.aircraft_id, aircraft.total_seats);
    res.status(201).json({ success: true, aircraft, seatsCreated });
  } catch (err) {
    next(err);
  }
}

async function deleteAircraft(req, res, next) {
  try {
    const aircraft = await Aircraft.findByPk(req.params.id);
    if (!aircraft) throw new ApiError(404, 'Aircraft not found.');
    await aircraft.destroy();
    res.json({ success: true, message: 'Aircraft removed.' });
  } catch (err) {
    next(err);
  }
}

// ----------------------------- Routes -----------------------------

async function listRoutes(req, res, next) {
  try {
    const routes = await FlightRoute.findAll({
      include: [
        { model: Airport, as: 'SourceAirport' },
        { model: Airport, as: 'DestinationAirport' },
      ],
    });
    res.json({ success: true, routes });
  } catch (err) {
    next(err);
  }
}

async function createRoute(req, res, next) {
  try {
    const route = await FlightRoute.create(req.body);
    res.status(201).json({ success: true, route });
  } catch (err) {
    next(err);
  }
}

async function deleteRoute(req, res, next) {
  try {
    const route = await FlightRoute.findByPk(req.params.id);
    if (!route) throw new ApiError(404, 'Route not found.');
    await route.destroy();
    res.json({ success: true, message: 'Route removed.' });
  } catch (err) {
    next(err);
  }
}

// ----------------------------- Schedules + Fares -----------------------------

async function listSchedules(req, res, next) {
  try {
    const schedules = await FlightSchedule.findAll({
      include: [
        { model: Airline },
        { model: Aircraft, as: 'Aircraft' },
        { model: FlightRoute, as: 'Route', include: [
          { model: Airport, as: 'SourceAirport' },
          { model: Airport, as: 'DestinationAirport' },
        ]},
        { model: Fare },
      ],
      order: [['created_at', 'DESC']],
    });
    res.json({ success: true, schedules });
  } catch (err) {
    next(err);
  }
}

// body: { airline_id, route_id, aircraft_id, flight_number, departure_time,
//         arrival_time, frequency, valid_from, valid_until,
//         fares: [{ class_id, base_price, tax_amount, currency }] }
async function createSchedule(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { fares, ...scheduleData } = req.body;
    const schedule = await FlightSchedule.create(scheduleData, { transaction: t });

    if (Array.isArray(fares) && fares.length > 0) {
      const fareRows = fares.map((f) => ({
        schedule_id: schedule.schedule_id,
        class_id: f.class_id,
        base_price: f.base_price,
        tax_amount: f.tax_amount || 0,
        currency: f.currency || 'USD',
        valid_from: scheduleData.valid_from,
        valid_until: scheduleData.valid_until,
      }));
      await Fare.bulkCreate(fareRows, { transaction: t });
    }

    await t.commit();
    const full = await FlightSchedule.findByPk(schedule.schedule_id, { include: [{ model: Fare }] });
    res.status(201).json({ success: true, schedule: full });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function updateSchedule(req, res, next) {
  try {
    const schedule = await FlightSchedule.findByPk(req.params.id);
    if (!schedule) throw new ApiError(404, 'Schedule not found.');
    const { fares, ...scheduleData } = req.body;
    await schedule.update(scheduleData);
    res.json({ success: true, schedule });
  } catch (err) {
    next(err);
  }
}

async function deleteSchedule(req, res, next) {
  try {
    const schedule = await FlightSchedule.findByPk(req.params.id);
    if (!schedule) throw new ApiError(404, 'Schedule not found.');
    await schedule.destroy();
    res.json({ success: true, message: 'Schedule removed.' });
  } catch (err) {
    next(err);
  }
}

async function updateFlightInstanceStatus(req, res, next) {
  try {
    const { status, gate_number } = req.body;
    const instance = await FlightInstance.findByPk(req.params.id);
    if (!instance) throw new ApiError(404, 'Flight instance not found.');
    if (status) instance.status = status;
    if (gate_number !== undefined) instance.gate_number = gate_number;
    await instance.save();
    res.json({ success: true, instance });
  } catch (err) {
    next(err);
  }
}

// ----------------------------- Seat classes (read-only reference) -----------------------------

async function listSeatClasses(req, res, next) {
  try {
    const seatClasses = await SeatClass.findAll();
    res.json({ success: true, seatClasses });
  } catch (err) {
    next(err);
  }
}

// ----------------------------- Bookings (admin view) -----------------------------

async function listAllBookings(req, res, next) {
  try {
    const { status } = req.query;
    const where = {};
    if (status) where.booking_status = status;

    const bookings = await Booking.findAll({
      where,
      include: [{ model: User, attributes: ['user_id', 'first_name', 'last_name', 'email'] }, ...bookingIncludes],
      order: [['created_at', 'DESC']],
    });
    res.json({ success: true, bookings });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboardStats,
  createAirport, updateAirport, deleteAirport,
  createAirline, updateAirline, deleteAirline,
  listAircraft, createAircraft, deleteAircraft,
  listRoutes, createRoute, deleteRoute,
  listSchedules, createSchedule, updateSchedule, deleteSchedule,
  updateFlightInstanceStatus,
  listSeatClasses,
  listAllBookings,
};
