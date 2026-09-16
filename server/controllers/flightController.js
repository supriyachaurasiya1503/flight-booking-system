const { FlightInstance, FlightSchedule, FlightRoute, Airport, Airline, Seat, Booking } = require('../models/Schemas');
const mockDb = require('../config/mockDb');

// @desc    Get all airports for search forms
// @route   GET /api/flights/airports
// @access  Public
const getAirports = async (req, res, next) => {
  try {
    if (global.dbConnected) {
      const airports = await Airport.find({});
      res.json({ success: true, airports });
    } else {
      res.json({ success: true, airports: mockDb.airports });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Search flights by route and date
// @route   GET /api/flights/search
// @access  Public
const searchFlights = async (req, res, next) => {
  try {
    const { from, to, date } = req.query;

    if (!from || !to || !date) {
      return res.status(400).json({ success: false, message: 'Please provide from, to, and date parameters' });
    }

    const searchDate = new Date(date);
    searchDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(searchDate);
    nextDay.setDate(searchDate.getDate() + 1);

    if (global.dbConnected) {
      const sourceAirport = await Airport.findOne({ airport_code: from });
      const destinationAirport = await Airport.findOne({ airport_code: to });

      if (!sourceAirport || !destinationAirport) {
        return res.json({ success: true, flights: [] });
      }

      // Resolve the codes from the search form to airport document IDs.
      const route = await FlightRoute.findOne({
        source_airport_id: sourceAirport._id,
        destination_airport_id: destinationAirport._id
      });

      if (!route) {
        return res.json({ success: true, flights: [] });
      }

      // Find schedules for this route
      const schedules = await FlightSchedule.find({ route_id: route._id });
      const scheduleIds = schedules.map(s => s._id);

      // Find instances for the schedule matching date range
      let instances = await FlightInstance.find({
        schedule_id: { $in: scheduleIds },
        flight_date: {
          $gte: searchDate,
          $lt: nextDay
        }
      })
      .populate({
        path: 'schedule_id',
        populate: [
          { path: 'airline_id' },
          { path: 'aircraft_id' },
          { path: 'route_id', populate: [{ path: 'source_airport_id' }, { path: 'destination_airport_id' }] }
        ]
      });

      if (instances.length === 0 && schedules.length > 0) {
        await FlightInstance.create(schedules.map((schedule, index) => ({
          schedule_id: schedule._id,
          flight_date: searchDate,
          status: 'Scheduled',
          gate_number: `Gate ${String.fromCharCode(65 + (index % 3))}${index + 1}`
        })));
        instances = await FlightInstance.find({
          schedule_id: { $in: scheduleIds },
          flight_date: { $gte: searchDate, $lt: nextDay }
        }).populate({
          path: 'schedule_id',
          populate: [
            { path: 'airline_id' },
            { path: 'aircraft_id' },
            { path: 'route_id', populate: [{ path: 'source_airport_id' }, { path: 'destination_airport_id' }] }
          ]
        });
      }

      // Map to consistent JSON structures
      const formattedFlights = instances.map(instance => {
        const schedule = instance.schedule_id;
        return {
          instance_id: instance._id,
          flight_number: schedule.flight_number,
          airline: {
            name: schedule.airline_id.airline_name,
            code: schedule.airline_id.airline_code
          },
          route: {
            from: schedule.route_id.source_airport_id.airport_code,
            from_city: schedule.route_id.source_airport_id.city,
            to: schedule.route_id.destination_airport_id.airport_code,
            to_city: schedule.route_id.destination_airport_id.city,
            duration: schedule.route_id.estimated_duration_minutes
          },
          departure_time: schedule.departure_time,
          arrival_time: schedule.arrival_time,
          status: instance.status,
          gate: instance.gate_number,
          flight_date: instance.flight_date
        };
      });

      res.json({ success: true, flights: formattedFlights });
    } else {
      // In-Memory mock search
      // Find source/destination airport first
      const sourceAp = mockDb.airports.find(ap => ap._id === from || ap.airport_code === from);
      const destAp = mockDb.airports.find(ap => ap._id === to || ap.airport_code === to);

      if (!sourceAp || !destAp) {
        return res.json({ success: true, flights: [] });
      }

      const route = mockDb.flightRoutes.find(
        r => r.source_airport_id === sourceAp._id && r.destination_airport_id === destAp._id
      );

      if (!route) {
        return res.json({ success: true, flights: [] });
      }

      const schedules = mockDb.flightSchedules.filter(s => s.route_id === route._id);
      const scheduleIds = schedules.map(s => s._id);

      // Match date
      let instances = mockDb.flightInstances.filter(inst => {
        const instDate = new Date(inst.flight_date);
        instDate.setHours(0,0,0,0);
        return scheduleIds.includes(inst.schedule_id) && instDate.getTime() === searchDate.getTime();
      });

      if (instances.length === 0 && schedules.length > 0) {
        schedules.forEach((schedule, index) => {
          const instance = {
            _id: `fi-auto-${schedule._id}-${searchDate.toISOString().slice(0, 10)}`,
            schedule_id: schedule._id,
            flight_date: new Date(searchDate),
            status: 'Scheduled',
            gate_number: `Gate ${String.fromCharCode(65 + (index % 3))}${index + 1}`,
            created_at: new Date(),
            updated_at: new Date()
          };
          mockDb.flightInstances.push(instance);
        });
        instances = mockDb.flightInstances.filter(inst => {
          const instDate = new Date(inst.flight_date);
          instDate.setHours(0, 0, 0, 0);
          return scheduleIds.includes(inst.schedule_id) && instDate.getTime() === searchDate.getTime();
        });
      }

      // Map details
      const formattedFlights = instances.map(instance => {
        const schedule = mockDb.flightSchedules.find(s => s._id === instance.schedule_id);
        const airline = mockDb.airlines.find(a => a._id === schedule.airline_id);
        return {
          instance_id: instance._id,
          flight_number: schedule.flight_number,
          airline: {
            name: airline.airline_name,
            code: airline.airline_code
          },
          route: {
            from: sourceAp.airport_code,
            from_city: sourceAp.city,
            to: destAp.airport_code,
            to_city: destAp.city,
            duration: route.estimated_duration_minutes
          },
          departure_time: schedule.departure_time,
          arrival_time: schedule.arrival_time,
          status: instance.status,
          gate: instance.gate_number,
          flight_date: instance.flight_date
        };
      });

      res.json({ success: true, flights: formattedFlights });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get flight details & seat map availability
// @route   GET /api/flights/instance/:id
// @access  Public
const getFlightInstanceDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (global.dbConnected) {
      const instance = await FlightInstance.findById(id).populate({
        path: 'schedule_id',
        populate: [
          { path: 'airline_id' },
          { path: 'aircraft_id' },
          { path: 'route_id', populate: [{ path: 'source_airport_id' }, { path: 'destination_airport_id' }] }
        ]
      });

      if (!instance) {
        return res.status(404).json({ success: false, message: 'Flight instance not found' });
      }

      const schedule = instance.schedule_id;
      const aircraft = schedule.aircraft_id;

      // Get all seats for this aircraft
      const seats = await Seat.find({ aircraft_id: aircraft._id }).populate('class_id');

      // Get bookings for this flight instance to check occupied seats
      const bookings = await Booking.find({
        flight_instance_id: instance._id,
        booking_status: 'Confirmed'
      });

      const occupiedSeatIds = new Set();
      bookings.forEach(b => {
        b.passengers.forEach(p => {
          occupiedSeatIds.add(p.seat_id.toString());
        });
      });

      // Structure seat layout
      const seatMap = seats.map(s => ({
        seat_id: s._id,
        seat_number: s.seat_number,
        row: s.seat_row,
        column: s.seat_column,
        class_name: s.class_id.class_name,
        class_code: s.class_id.class_code,
        is_window: s.is_window,
        is_aisle: s.is_aisle,
        is_emergency_exit: s.is_emergency_exit,
        is_booked: occupiedSeatIds.has(s._id.toString())
      }));

      // Find fares for this schedule
      const fares = await require('../models/Schemas').Fare.find({ schedule_id: schedule._id }).populate('class_id');

      res.json({
        success: true,
        flight: {
          instance_id: instance._id,
          flight_number: schedule.flight_number,
          airline: schedule.airline_id,
          route: schedule.route_id,
          departure_time: schedule.departure_time,
          arrival_time: schedule.arrival_time,
          flight_date: instance.flight_date,
          status: instance.status,
          gate: instance.gate_number
        },
        seat_map: seatMap,
        fares: fares.map(f => ({
          class_code: f.class_id.class_code,
          class_name: f.class_id.class_name,
          base_price: f.base_price,
          tax_amount: f.tax_amount,
          baggage_allowance: f.class_id.baggage_allowance_kg,
          meal_service: f.class_id.meal_service,
          priority_boarding: f.class_id.priority_boarding
        }))
      });
    } else {
      // In-Memory mock details
      const instance = mockDb.flightInstances.find(inst => inst._id === id);
      if (!instance) {
        return res.status(404).json({ success: false, message: 'Flight instance not found' });
      }

      const schedule = mockDb.flightSchedules.find(s => s._id === instance.schedule_id);
      const airline = mockDb.airlines.find(a => a._id === schedule.airline_id);
      const aircraft = mockDb.aircrafts.find(ac => ac._id === schedule.aircraft_id);
      const route = mockDb.flightRoutes.find(r => r._id === schedule.route_id);
      const sourceAp = mockDb.airports.find(ap => ap._id === route.source_airport_id);
      const destAp = mockDb.airports.find(ap => ap._id === route.destination_airport_id);

      // Join route airports
      const populatedRoute = {
        ...route,
        source_airport_id: sourceAp,
        destination_airport_id: destAp
      };

      // Get seats for this aircraft
      const seats = mockDb.seats.filter(s => s.aircraft_id === aircraft._id);

      // Get bookings for this instance to find occupied seats
      const activeBookings = mockDb.bookings.filter(
        b => b.flight_instance_id === id && b.booking_status === 'Confirmed'
      );

      const occupiedSeatIds = new Set();
      activeBookings.forEach(b => {
        b.passengers.forEach(p => {
          occupiedSeatIds.add(p.seat_id);
        });
      });

      const seatMap = seats.map(s => {
        const sc = mockDb.seatClasses.find(c => c._id === s.class_id);
        return {
          seat_id: s._id,
          seat_number: s.seat_number,
          row: s.seat_row,
          column: s.seat_column,
          class_name: sc.class_name,
          class_code: sc.class_code,
          is_window: s.is_window,
          is_aisle: s.is_aisle,
          is_emergency_exit: s.is_emergency_exit,
          is_booked: occupiedSeatIds.has(s._id)
        };
      });

      // Fares
      const fares = mockDb.fares.filter(f => f.schedule_id === schedule._id);
      const formattedFares = fares.map(f => {
        const sc = mockDb.seatClasses.find(c => c._id === f.class_id);
        return {
          class_code: sc.class_code,
          class_name: sc.class_name,
          base_price: f.base_price,
          tax_amount: f.tax_amount,
          baggage_allowance: sc.baggage_allowance_kg,
          meal_service: sc.meal_service,
          priority_boarding: sc.priority_boarding
        };
      });

      res.json({
        success: true,
        flight: {
          instance_id: instance._id,
          flight_number: schedule.flight_number,
          airline,
          route: populatedRoute,
          departure_time: schedule.departure_time,
          arrival_time: schedule.arrival_time,
          flight_date: instance.flight_date,
          status: instance.status,
          gate: instance.gate_number
        },
        seat_map: seatMap,
        fares: formattedFares
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { getAirports, searchFlights, getFlightInstanceDetails };
