const { Booking, Refund, RescheduleRequest, FlightInstance, FlightSchedule, Airline, Airport } = require('../models/Schemas');
const mockDb = require('../config/mockDb');

// @desc    Get Admin Dashboard Stats & Charts
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    if (global.dbConnected) {
      const totalBookings = await Booking.countDocuments({});
      const activeFlights = await FlightInstance.countDocuments({ status: { $ne: 'Cancelled' } });
      const cancelledBookings = await Booking.countDocuments({ booking_status: 'Cancelled' });
      
      const revenueResults = await Booking.aggregate([
        { $match: { booking_status: 'Confirmed' } },
        { $group: { _id: null, total: { $sum: '$total_amount' } } }
      ]);
      const totalRevenue = revenueResults.length > 0 ? revenueResults[0].total : 0;

      // Group by airline for chart
      const airlineStats = await Booking.aggregate([
        { $match: { booking_status: 'Confirmed' } },
        {
          $lookup: {
            from: 'flightinstances',
            localField: 'flight_instance_id',
            foreignField: '_id',
            as: 'instance'
          }
        },
        { $unwind: '$instance' },
        {
          $lookup: {
            from: 'flightschedules',
            localField: 'instance.schedule_id',
            foreignField: '_id',
            as: 'schedule'
          }
        },
        { $unwind: '$schedule' },
        {
          $lookup: {
            from: 'airlines',
            localField: 'schedule.airline_id',
            foreignField: '_id',
            as: 'airline'
          }
        },
        { $unwind: '$airline' },
        {
          $group: {
            _id: '$airline.airline_name',
            value: { $sum: '$total_amount' },
            count: { $sum: 1 }
          }
        }
      ]);

      const chartData = airlineStats.map(stat => ({
        name: stat._id,
        revenue: stat.value,
        bookings: stat.count
      }));

      res.json({
        success: true,
        stats: {
          totalBookings,
          activeFlights,
          totalRevenue,
          cancelledBookings
        },
        chartData
      });
    } else {
      // In-Memory mock
      const totalBookings = mockDb.bookings.length;
      const activeFlights = mockDb.flightInstances.filter(i => i.status !== 'Cancelled').length;
      const cancelledBookings = mockDb.bookings.filter(b => b.booking_status === 'Cancelled').length;
      
      const totalRevenue = mockDb.bookings
        .filter(b => b.booking_status === 'Confirmed')
        .reduce((sum, b) => sum + b.total_amount, 0);

      // Airline distribution
      const airlineBookings = {};
      mockDb.bookings.filter(b => b.booking_status === 'Confirmed').forEach(b => {
        const inst = mockDb.flightInstances.find(i => i._id === b.flight_instance_id);
        const sched = mockDb.flightSchedules.find(s => s._id === inst.schedule_id);
        const airl = mockDb.airlines.find(a => a._id === sched.airline_id);
        
        if (!airlineBookings[airl.airline_name]) {
          airlineBookings[airl.airline_name] = { revenue: 0, count: 0 };
        }
        airlineBookings[airl.airline_name].revenue += b.total_amount;
        airlineBookings[airl.airline_name].count += 1;
      });

      const chartData = Object.keys(airlineBookings).map(name => ({
        name,
        revenue: airlineBookings[name].revenue,
        bookings: airlineBookings[name].count
      }));

      // Default seed data if no bookings exist yet to make chart look pretty
      if (chartData.length === 0) {
        chartData.push(
          { name: "Turkish Airlines", revenue: 2400, bookings: 5 },
          { name: "Vistara", revenue: 1800, bookings: 4 },
          { name: "Air India", revenue: 3100, bookings: 6 },
          { name: "British Airways", revenue: 4500, bookings: 8 }
        );
      }

      res.json({
        success: true,
        stats: {
          totalBookings,
          activeFlights,
          totalRevenue,
          cancelledBookings
        },
        chartData
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update flight instance status
// @route   PUT /api/admin/flights/:id/status
// @access  Private/Admin
const updateFlightStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, gate_number } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'Please specify status' });
    }

    if (global.dbConnected) {
      const flight = await FlightInstance.findById(id);
      if (!flight) {
        return res.status(404).json({ success: false, message: 'Flight not found' });
      }

      flight.status = status;
      if (gate_number) {
        flight.gate_number = gate_number;
      }
      await flight.save();

      res.json({ success: true, message: 'Flight updated successfully', flight });
    } else {
      const flight = mockDb.flightInstances.find(f => f._id === id);
      if (!flight) {
        return res.status(404).json({ success: false, message: 'Flight not found' });
      }

      flight.status = status;
      if (gate_number) {
        flight.gate_number = gate_number;
      }

      res.json({ success: true, message: 'Flight updated successfully', flight });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new flight instance (schedules new dates)
// @route   POST /api/admin/flights
// @access  Private/Admin
const createFlightInstance = async (req, res, next) => {
  try {
    const { schedule_id, flight_date, gate_number } = req.body;

    if (!schedule_id || !flight_date) {
      return res.status(400).json({ success: false, message: 'Please specify schedule and date' });
    }

    if (global.dbConnected) {
      const flight = await FlightInstance.create({
        schedule_id,
        flight_date: new Date(flight_date),
        status: 'Scheduled',
        gate_number: gate_number || `Gate A${Math.floor(Math.random() * 20) + 1}`
      });

      res.status(201).json({ success: true, message: 'Flight instance created', flight });
    } else {
      const schedule = mockDb.flightSchedules.find(s => s._id === schedule_id);
      if (!schedule) {
        return res.status(400).json({ success: false, message: 'Invalid schedule' });
      }

      const flight = {
        _id: `fi-${Date.now()}`,
        schedule_id,
        flight_date: new Date(flight_date),
        status: 'Scheduled',
        gate_number: gate_number || `Gate A${Math.floor(Math.random() * 20) + 1}`,
        created_at: new Date(),
        updated_at: new Date()
      };

      mockDb.flightInstances.push(flight);
      res.status(201).json({ success: true, message: 'Flight instance created', flight });
    }
  } catch (error) {
    next(error);
  }
};

const getAdminFlights = async (req, res, next) => {
  try {
    if (global.dbConnected) {
      const instances = await FlightInstance.find({}).sort({ flight_date: 1 }).limit(100).populate({
        path: 'schedule_id',
        populate: [
          { path: 'airline_id' },
          { path: 'route_id', populate: [{ path: 'source_airport_id' }, { path: 'destination_airport_id' }] }
        ]
      });

      return res.json({ success: true, flights: instances.map(instance => ({
        instance_id: instance._id,
        flight_number: instance.schedule_id.flight_number,
        airline: { name: instance.schedule_id.airline_id.airline_name, code: instance.schedule_id.airline_id.airline_code },
        route: {
          from: instance.schedule_id.route_id.source_airport_id.airport_code,
          to: instance.schedule_id.route_id.destination_airport_id.airport_code
        },
        flight_date: instance.flight_date,
        departure_time: instance.schedule_id.departure_time,
        arrival_time: instance.schedule_id.arrival_time,
        status: instance.status,
        gate: instance.gate_number
      })) });
    }

    const flights = mockDb.flightInstances.slice().sort((a, b) => new Date(a.flight_date) - new Date(b.flight_date)).slice(0, 100).map(instance => {
      const schedule = mockDb.flightSchedules.find(item => item._id === instance.schedule_id);
      const airline = mockDb.airlines.find(item => item._id === schedule.airline_id);
      const route = mockDb.flightRoutes.find(item => item._id === schedule.route_id);
      return {
        instance_id: instance._id,
        flight_number: schedule.flight_number,
        airline: { name: airline.airline_name, code: airline.airline_code },
        route: { from: mockDb.airports.find(item => item._id === route.source_airport_id).airport_code, to: mockDb.airports.find(item => item._id === route.destination_airport_id).airport_code },
        flight_date: instance.flight_date,
        departure_time: schedule.departure_time,
        arrival_time: schedule.arrival_time,
        status: instance.status,
        gate: instance.gate_number
      };
    });
    res.json({ success: true, flights });
  } catch (error) {
    next(error);
  }
};

const getAdminBookings = async (req, res, next) => {
  try {
    if (global.dbConnected) {
      const bookings = await Booking.find({}).sort({ created_at: -1 }).limit(100)
        .populate('user_id', 'email first_name last_name')
        .populate('class_id')
        .populate({ path: 'flight_instance_id', populate: { path: 'schedule_id', populate: [{ path: 'airline_id' }, { path: 'route_id', populate: [{ path: 'source_airport_id' }, { path: 'destination_airport_id' }] }] } });
      return res.json({ success: true, bookings });
    }

    const bookings = mockDb.bookings.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 100).map(booking => {
      const instance = mockDb.flightInstances.find(item => item._id === booking.flight_instance_id);
      const schedule = mockDb.flightSchedules.find(item => item._id === instance.schedule_id);
      const route = mockDb.flightRoutes.find(item => item._id === schedule.route_id);
      const source = mockDb.airports.find(item => item._id === route.source_airport_id);
      const destination = mockDb.airports.find(item => item._id === route.destination_airport_id);
      const user = mockDb.users.find(item => item._id === booking.user_id);
      return { ...booking, user_id: user, flight_instance_id: { ...instance, schedule_id: { ...schedule, airline_id: mockDb.airlines.find(item => item._id === schedule.airline_id), route_id: { ...route, source_airport_id: source, destination_airport_id: destination } } } };
    });
    res.json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
};

const cancelAdminBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (global.dbConnected) {
      const booking = await Booking.findById(id);
      if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
      if (booking.booking_status === 'Cancelled') return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
      booking.booking_status = 'Cancelled';
      await booking.save();
      const refundAmount = booking.total_amount * 0.9;
      const refund = await Refund.create({ booking_id: booking._id, refund_amount: refundAmount, refund_method: 'Original Payment Method', refund_status: 'Processed', refund_transaction_id: `ADMIN-TXN-${Date.now()}`, processed_by: req.user._id, processed_at: new Date() });
      return res.json({ success: true, refund_amount: refund.refund_amount, message: 'Booking cancelled and refund processed' });
    }

    const booking = mockDb.bookings.find(item => item._id === id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.booking_status === 'Cancelled') return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
    booking.booking_status = 'Cancelled';
    const refundAmount = booking.total_amount * 0.9;
    mockDb.refunds.push({ _id: `r-admin-${Date.now()}`, booking_id: booking._id, refund_amount: refundAmount, refund_method: 'Original Payment Method', refund_status: 'Processed', refund_transaction_id: `ADMIN-TXN-${Date.now()}`, processed_by: req.user._id, processed_at: new Date() });
    res.json({ success: true, refund_amount: refundAmount, message: 'Booking cancelled and refund processed' });
  } catch (error) {
    next(error);
  }
};

const rescheduleAdminBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { flight_instance_id } = req.body;
    if (!flight_instance_id) return res.status(400).json({ success: false, message: 'Please select a replacement flight' });

    if (global.dbConnected) {
      const [booking, replacement] = await Promise.all([Booking.findById(id), FlightInstance.findById(flight_instance_id)]);
      if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
      if (!replacement) return res.status(404).json({ success: false, message: 'Replacement flight not found' });
      if (booking.booking_status === 'Cancelled') return res.status(400).json({ success: false, message: 'Cancelled bookings cannot be rescheduled' });
      booking.flight_instance_id = replacement._id;
      await booking.save();
      return res.json({ success: true, message: 'Booking rescheduled successfully' });
    }

    const booking = mockDb.bookings.find(item => item._id === id);
    const replacement = mockDb.flightInstances.find(item => item._id === flight_instance_id);
    if (!booking || !replacement) return res.status(404).json({ success: false, message: 'Booking or replacement flight not found' });
    if (booking.booking_status === 'Cancelled') return res.status(400).json({ success: false, message: 'Cancelled bookings cannot be rescheduled' });
    booking.flight_instance_id = replacement._id;
    booking.updated_at = new Date();
    res.json({ success: true, message: 'Booking rescheduled successfully' });
  } catch (error) {
    next(error);
  }
};

const approveRescheduleRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { flight_instance_id } = req.body;
    if (!flight_instance_id) return res.status(400).json({ success: false, message: 'Please select a replacement flight' });

    if (global.dbConnected) {
      const request = await RescheduleRequest.findById(id);
      const replacement = await FlightInstance.findById(flight_instance_id);
      if (!request || !replacement) return res.status(404).json({ success: false, message: 'Request or replacement flight not found' });
      const booking = await Booking.findById(request.booking_id);
      if (!booking || booking.booking_status === 'Cancelled') return res.status(400).json({ success: false, message: 'Booking cannot be rescheduled' });
      booking.flight_instance_id = replacement._id;
      await booking.save();
      request.status = 'Approved';
      request.reviewed_by = req.user._id;
      request.reviewed_at = new Date();
      await request.save();
      return res.json({ success: true, message: 'Reschedule approved and booking updated' });
    }

    const request = mockDb.rescheduleRequests.find(item => item._id === id);
    const replacement = mockDb.flightInstances.find(item => item._id === flight_instance_id);
    if (!request || !replacement) return res.status(404).json({ success: false, message: 'Request or replacement flight not found' });
    const booking = mockDb.bookings.find(item => item._id === request.booking_id);
    if (!booking || booking.booking_status === 'Cancelled') return res.status(400).json({ success: false, message: 'Booking cannot be rescheduled' });
    booking.flight_instance_id = replacement._id;
    request.status = 'Approved';
    request.reviewed_by = req.user._id;
    request.reviewed_at = new Date();
    res.json({ success: true, message: 'Reschedule approved and booking updated' });
  } catch (error) {
    next(error);
  }
};

const getRescheduleRequests = async (req, res, next) => {
  try {
    if (global.dbConnected) {
      const requests = await RescheduleRequest.find({}).sort({ created_at: -1 }).limit(100)
        .populate('user_id', 'email first_name last_name')
        .populate('booking_id', 'pnr booking_status');
      return res.json({ success: true, requests });
    }
    const requests = mockDb.rescheduleRequests.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map(request => ({
      ...request,
      user_id: mockDb.users.find(user => user._id === request.user_id),
      booking_id: mockDb.bookings.find(booking => booking._id === request.booking_id)
    }));
    res.json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, updateFlightStatus, createFlightInstance, getAdminFlights, getAdminBookings, cancelAdminBooking, rescheduleAdminBooking, getRescheduleRequests, approveRescheduleRequest };
