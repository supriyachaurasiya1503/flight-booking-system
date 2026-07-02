const { Op } = require('sequelize');
const {
  sequelize,
  Booking,
  BookingPassenger,
  Passenger,
  Seat,
  SeatClass,
  Fare,
  FlightInstance,
  FlightSchedule,
  FlightRoute,
  Airport,
  Airline,
  Payment,
  Cancellation,
  Refund,
} = require('../models');
const generatePNR = require('../utils/generatePNR');
const ApiError = require('../utils/ApiError');

const bookingIncludes = [
  {
    model: BookingPassenger,
    as: 'Segments',
    include: [
      { model: Passenger, as: 'Passenger' },
      { model: Seat, as: 'Seat' },
      { model: SeatClass, as: 'SeatClass' },
      {
        model: FlightInstance,
        as: 'FlightInstance',
        include: [{
          model: FlightSchedule,
          as: 'Schedule',
          include: [
            { model: Airline },
            { model: FlightRoute, as: 'Route', include: [
              { model: Airport, as: 'SourceAirport' },
              { model: Airport, as: 'DestinationAirport' },
            ]},
          ],
        }],
      },
    ],
  },
  { model: Payment },
];

async function createBooking(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { instance_id, passengers } = req.body;
    if (!instance_id || !Array.isArray(passengers) || passengers.length === 0) {
      throw new ApiError(400, 'Select a flight and at least one passenger with a seat to book.');
    }

    const instance = await FlightInstance.findByPk(instance_id, { transaction: t });
    if (!instance) throw new ApiError(404, 'Flight not found.');
    if (instance.status === 'cancelled') {
      throw new ApiError(400, 'This flight has been cancelled and can no longer be booked.');
    }

    let totalAmount = 0;
    let currency = 'USD';
    const segmentRows = [];

    for (const p of passengers) {
      const { seat_id, fare_id, first_name, last_name, passport_number, date_of_birth, gender, nationality } = p;
      if (!seat_id || !fare_id || !first_name || !last_name) {
        throw new ApiError(400, 'Each passenger needs a name, fare class and seat selected.');
      }

      const fare = await Fare.findByPk(fare_id, { transaction: t });
      if (!fare) throw new ApiError(404, 'Selected fare is no longer available.');

      const existingSeat = await BookingPassenger.findOne({
        where: { instance_id, seat_id },
        transaction: t,
      });
      if (existingSeat) {
        throw new ApiError(409, `Seat is already booked by another passenger. Please choose a different seat.`);
      }

      const passenger = await Passenger.create({
        user_id: req.user.user_id,
        first_name,
        last_name,
        passport_number,
        date_of_birth: date_of_birth || null,
        gender,
        nationality,
      }, { transaction: t });

      const price = Number(fare.base_price) + Number(fare.tax_amount);
      totalAmount += price;
      currency = fare.currency;

      segmentRows.push({
        passenger_id: passenger.passenger_id,
        instance_id,
        seat_id,
        class_id: fare.class_id,
        fare_id: fare.fare_id,
      });
    }

    const booking = await Booking.create({
      user_id: req.user.user_id,
      pnr: generatePNR(),
      booking_status: 'pending',
      total_amount: totalAmount,
      currency,
    }, { transaction: t });

    for (const row of segmentRows) {
      await BookingPassenger.create({ ...row, booking_id: booking.booking_id }, { transaction: t });
    }

    await t.commit();

    const fullBooking = await Booking.findByPk(booking.booking_id, { include: bookingIncludes });
    res.status(201).json({ success: true, booking: fullBooking });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function getMyBookings(req, res, next) {
  try {
    const bookings = await Booking.findAll({
      where: { user_id: req.user.user_id },
      include: bookingIncludes,
      order: [['created_at', 'DESC']],
    });
    res.json({ success: true, bookings });
  } catch (err) {
    next(err);
  }
}

async function getBookingById(req, res, next) {
  try {
    const booking = await Booking.findByPk(req.params.id, { include: bookingIncludes });
    if (!booking) throw new ApiError(404, 'Booking not found.');
    if (booking.user_id !== req.user.user_id && req.user.role !== 'admin') {
      throw new ApiError(403, "You don't have access to this booking.");
    }
    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
}

async function cancelBooking(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const booking = await Booking.findByPk(req.params.id, { include: [{ model: Payment }], transaction: t });
    if (!booking) throw new ApiError(404, 'Booking not found.');
    if (booking.user_id !== req.user.user_id && req.user.role !== 'admin') {
      throw new ApiError(403, "You don't have access to this booking.");
    }
    if (booking.booking_status === 'cancelled') {
      throw new ApiError(400, 'This booking has already been cancelled.');
    }

    const cancellation = await Cancellation.create({
      booking_id: booking.booking_id,
      reason: req.body.reason || 'Cancelled by passenger',
      cancelled_by: req.user.user_id,
    }, { transaction: t });

    booking.booking_status = 'cancelled';
    await booking.save({ transaction: t });

    if (booking.Payment && booking.Payment.payment_status === 'success') {
      await Refund.create({
        cancellation_id: cancellation.cancellation_id,
        payment_id: booking.Payment.payment_id,
        refund_amount: booking.Payment.amount,
        refund_method: booking.Payment.payment_method,
        refund_status: 'processed',
        refund_transaction_id: `RFND-${Date.now()}`,
        processed_by: req.user.user_id,
        processed_at: new Date(),
      }, { transaction: t });

      booking.Payment.payment_status = 'refunded';
      await booking.Payment.save({ transaction: t });
    }

    await t.commit();

    const fullBooking = await Booking.findByPk(booking.booking_id, { include: bookingIncludes });
    res.json({ success: true, booking: fullBooking, message: 'Booking cancelled. Any eligible refund has been processed.' });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

module.exports = { createBooking, getMyBookings, getBookingById, cancelBooking, bookingIncludes };
