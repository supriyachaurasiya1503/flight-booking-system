const { Booking, Passenger, Seat, Refund, RescheduleRequest, FlightInstance, SeatClass } = require('../models/Schemas');
const mockDb = require('../config/mockDb');

// Helper to generate a 6-letter unique PNR code
const generatePNR = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let pnr = '';
  for (let i = 0; i < 6; i++) {
    pnr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pnr;
};

// @desc    Create a new booking (Ticketing)
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res, next) => {
  try {
    const { flight_instance_id, class_code, passengers, payment_details } = req.body;
    const userId = req.user._id;

    if (!flight_instance_id || !class_code || !passengers || passengers.length === 0) {
      return res.status(400).json({ success: false, message: 'Missing required booking details' });
    }

    const pnr = generatePNR();

    if (global.dbConnected) {
      // Find Class
      const seatClass = await SeatClass.findOne({ class_code });
      if (!seatClass) {
        return res.status(404).json({ success: false, message: 'Seat class not found' });
      }

      // 1. Create Passenger documents and verify seat selections
      const passengerList = [];
      let totalBase = 0;
      let totalTax = 0;

      // Find fares for calculation
      const instance = await FlightInstance.findById(flight_instance_id).populate('schedule_id');
      const fare = await require('../models/Schemas').Fare.findOne({
        schedule_id: instance.schedule_id._id,
        class_id: seatClass._id
      });

      const basePrice = fare ? fare.base_price : 350;
      const taxAmount = fare ? fare.tax_amount : 50;

      for (const p of passengers) {
        const passengerDoc = await Passenger.create({
          first_name: p.first_name,
          last_name: p.last_name,
          passport_number: p.passport_number,
          date_of_birth: new Date(p.date_of_birth),
          gender: p.gender,
          nationality: p.nationality
        });

        // Verify seat availability
        const seat = await Seat.findOne({ aircraft_id: instance.schedule_id.aircraft_id, seat_number: p.seat_number });
        if (!seat) {
          return res.status(400).json({ success: false, message: `Seat ${p.seat_number} not found` });
        }

        // Check if already booked
        const seatBooked = await Booking.findOne({
          flight_instance_id: instance._id,
          booking_status: 'Confirmed',
          'passengers.seat_id': seat._id
        });

        if (seatBooked) {
          return res.status(400).json({ success: false, message: `Seat ${p.seat_number} is already booked` });
        }

        passengerList.push({
          passenger_id: passengerDoc._id,
          seat_id: seat._id
        });

        totalBase += basePrice;
        totalTax += taxAmount;
      }

      const totalAmount = totalBase + totalTax;

      const booking = await Booking.create({
        user_id: userId,
        pnr,
        booking_status: 'Confirmed',
        total_amount: totalAmount,
        currency: 'USD',
        passengers: passengerList,
        flight_instance_id,
        class_id: seatClass._id
      });

      res.status(201).json({
        success: true,
        message: 'Booking completed successfully',
        pnr,
        booking_id: booking._id,
        total_amount: totalAmount
      });
    } else {
      // In-Memory mock
      const instance = mockDb.flightInstances.find(inst => inst._id === flight_instance_id);
      if (!instance) {
        return res.status(404).json({ success: false, message: 'Flight instance not found' });
      }

      const schedule = mockDb.flightSchedules.find(s => s._id === instance.schedule_id);
      const sc = mockDb.seatClasses.find(c => c.class_code === class_code);
      const fare = mockDb.fares.find(f => f.schedule_id === schedule._id && f.class_id === sc._id);

      const basePrice = fare ? fare.base_price : 350;
      const taxAmount = fare ? fare.tax_amount : 50;

      const passengerList = [];
      let totalAmount = 0;

      for (const p of passengers) {
        // Create passenger
        const newPassenger = {
          _id: `p-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          first_name: p.first_name,
          last_name: p.last_name,
          passport_number: p.passport_number,
          date_of_birth: new Date(p.date_of_birth),
          gender: p.gender,
          nationality: p.nationality,
          created_at: new Date()
        };
        mockDb.passengers.push(newPassenger);

        // Find seat
        const seat = mockDb.seats.find(s => s.aircraft_id === schedule.aircraft_id && s.seat_number === p.seat_number);
        if (!seat) {
          return res.status(400).json({ success: false, message: `Seat ${p.seat_number} not found` });
        }

        // Check if booked
        const isBooked = mockDb.bookings.some(
          b => b.flight_instance_id === flight_instance_id &&
               b.booking_status === 'Confirmed' &&
               b.passengers.some(pass => pass.seat_id === seat._id)
        );

        if (isBooked) {
          return res.status(400).json({ success: false, message: `Seat ${p.seat_number} is already booked` });
        }

        passengerList.push({
          passenger_id: newPassenger._id,
          seat_id: seat._id
        });

        totalAmount += (basePrice + taxAmount);
      }

      const newBooking = {
        _id: `b-${Date.now()}`,
        user_id: userId,
        pnr,
        booking_status: 'Confirmed',
        total_amount: totalAmount,
        currency: 'USD',
        booking_date: new Date(),
        passengers: passengerList,
        flight_instance_id,
        class_id: sc._id,
        created_at: new Date(),
        updated_at: new Date()
      };

      mockDb.bookings.push(newBooking);

      res.status(201).json({
        success: true,
        message: 'Booking completed successfully',
        pnr,
        booking_id: newBooking._id,
        total_amount: totalAmount
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
const getUserBookings = async (req, res, next) => {
  try {
    const userId = req.user._id;

    if (global.dbConnected) {
      const bookings = await Booking.find({ user_id: userId })
        .populate('class_id')
        .populate({
          path: 'flight_instance_id',
          populate: {
            path: 'schedule_id',
            populate: [
              { path: 'airline_id' },
              { path: 'route_id', populate: [{ path: 'source_airport_id' }, { path: 'destination_airport_id' }] }
            ]
          }
        })
        .populate('passengers.passenger_id')
        .populate('passengers.seat_id')
        .sort({ created_at: -1 });

      res.json({ success: true, bookings });
    } else {
      // In-Memory mock retrieval
      const userBookings = mockDb.bookings.filter(b => b.user_id === userId);

      const populatedBookings = userBookings.map(b => {
        const cl = mockDb.seatClasses.find(c => c._id === b.class_id);
        const inst = mockDb.flightInstances.find(i => i._id === b.flight_instance_id);
        const sched = mockDb.flightSchedules.find(s => s._id === inst.schedule_id);
        const airl = mockDb.airlines.find(a => a._id === sched.airline_id);
        const route = mockDb.flightRoutes.find(r => r._id === sched.route_id);
        const srcAp = mockDb.airports.find(ap => ap._id === route.source_airport_id);
        const dstAp = mockDb.airports.find(ap => ap._id === route.destination_airport_id);

        const passengersPopulated = b.passengers.map(p => {
          const passInfo = mockDb.passengers.find(pa => pa._id === p.passenger_id);
          const seatInfo = mockDb.seats.find(se => se._id === p.seat_id);
          return {
            passenger_id: passInfo,
            seat_id: seatInfo
          };
        });

        return {
          _id: b._id,
          pnr: b.pnr,
          booking_status: b.booking_status,
          total_amount: b.total_amount,
          currency: b.currency,
          booking_date: b.booking_date,
          created_at: b.created_at,
          class_id: cl,
          passengers: passengersPopulated,
          flight_instance_id: {
            _id: inst._id,
            flight_date: inst.flight_date,
            status: inst.status,
            gate_number: inst.gate_number,
            schedule_id: {
              flight_number: sched.flight_number,
              departure_time: sched.departure_time,
              arrival_time: sched.arrival_time,
              airline_id: airl,
              route_id: {
                ...route,
                source_airport_id: srcAp,
                destination_airport_id: dstAp
              }
            }
          }
        };
      });

      // Sort descending
      populatedBookings.sort((a,b) => b.created_at - a.created_at);

      res.json({ success: true, bookings: populatedBookings });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking (Cancellations & Refunds)
// @route   POST /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (global.dbConnected) {
      const booking = await Booking.findOne({ _id: id, user_id: userId });

      if (!booking) {
        return res.status(404).json({ success: false, message: 'Booking not found' });
      }

      if (booking.booking_status === 'Cancelled') {
        return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
      }

      // Mark cancelled
      booking.booking_status = 'Cancelled';
      await booking.save();

      // Process automated refund (mock)
      const refundAmount = booking.total_amount * 0.9; // 10% cancellation charge
      const refundTransactionId = `TXN-${Date.now()}`;

      const refund = await Refund.create({
        booking_id: booking._id,
        refund_amount: refundAmount,
        refund_method: 'Original Payment Method',
        refund_status: 'Processed',
        refund_transaction_id: refundTransactionId,
        processed_by: userId,
        processed_at: new Date()
      });

      res.json({
        success: true,
        message: 'Booking cancelled and refund processed',
        refund_amount: refundAmount,
        transaction_id: refundTransactionId
      });
    } else {
      // In-Memory mock
      const booking = mockDb.bookings.find(b => b._id === id && b.user_id === userId);

      if (!booking) {
        return res.status(404).json({ success: false, message: 'Booking not found' });
      }

      if (booking.booking_status === 'Cancelled') {
        return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
      }

      booking.booking_status = 'Cancelled';
      booking.updated_at = new Date();

      const refundAmount = booking.total_amount * 0.9;
      const refundTransactionId = `TXN-${Date.now()}`;

      const refund = {
        _id: `r-${Date.now()}`,
        booking_id: booking._id,
        refund_amount: refundAmount,
        refund_method: 'Original Payment Method',
        refund_status: 'Processed',
        refund_transaction_id: refundTransactionId,
        processed_by: userId,
        processed_at: new Date(),
        created_at: new Date()
      };

      mockDb.refunds.push(refund);

      res.json({
        success: true,
        message: 'Booking cancelled and refund processed successfully',
        refund_amount: refundAmount,
        transaction_id: refundTransactionId
      });
    }
  } catch (error) {
    next(error);
  }
};

const requestReschedule = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { requested_date, requested_from, requested_to, notes } = req.body;
    const userId = req.user._id;

    if (!requested_date || !requested_from || !requested_to) {
      return res.status(400).json({ success: false, message: 'Date, departure, and destination are required' });
    }
    if (requested_from.toUpperCase() === requested_to.toUpperCase()) {
      return res.status(400).json({ success: false, message: 'Departure and destination must be different' });
    }

    if (global.dbConnected) {
      const booking = await Booking.findOne({ _id: id, user_id: userId });
      if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
      if (booking.booking_status === 'Cancelled') return res.status(400).json({ success: false, message: 'Cancelled bookings cannot be rescheduled' });
      const pending = await RescheduleRequest.findOne({ booking_id: id, status: 'Pending' });
      if (pending) return res.status(400).json({ success: false, message: 'A reschedule request is already pending' });
      const request = await RescheduleRequest.create({ booking_id: id, user_id: userId, requested_date: new Date(requested_date), requested_from: requested_from.toUpperCase(), requested_to: requested_to.toUpperCase(), notes: notes || '' });
      return res.status(201).json({ success: true, request_id: request._id, message: 'Reschedule request submitted for admin review' });
    }

    const booking = mockDb.bookings.find(item => item._id === id && item.user_id === userId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.booking_status === 'Cancelled') return res.status(400).json({ success: false, message: 'Cancelled bookings cannot be rescheduled' });
    if (mockDb.rescheduleRequests.some(item => item.booking_id === id && item.status === 'Pending')) return res.status(400).json({ success: false, message: 'A reschedule request is already pending' });
    const request = { _id: `rr-${Date.now()}`, booking_id: id, user_id: userId, requested_date: new Date(requested_date), requested_from: requested_from.toUpperCase(), requested_to: requested_to.toUpperCase(), notes: notes || '', status: 'Pending', created_at: new Date(), updated_at: new Date() };
    mockDb.rescheduleRequests.push(request);
    res.status(201).json({ success: true, request_id: request._id, message: 'Reschedule request submitted for admin review' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createBooking, getUserBookings, cancelBooking, requestReschedule };
