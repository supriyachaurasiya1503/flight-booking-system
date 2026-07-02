const { Booking, Payment } = require('../models');
const { bookingIncludes } = require('./bookingController');
const ApiError = require('../utils/ApiError');

// This is a MOCK payment gateway: it never contacts a real processor.
// It exists so the booking flow has a believable "pay now" step that
// always succeeds, which is appropriate for a student/demo project.
async function payForBooking(req, res, next) {
  try {
    const { payment_method, card_last4 } = req.body;
    const booking = await Booking.findByPk(req.params.bookingId, { include: [{ model: Payment }] });
    if (!booking) throw new ApiError(404, 'Booking not found.');
    if (booking.user_id !== req.user.user_id) throw new ApiError(403, "You don't have access to this booking.");
    if (booking.booking_status === 'cancelled') throw new ApiError(400, 'This booking was cancelled.');
    if (booking.Payment && booking.Payment.payment_status === 'success') {
      throw new ApiError(400, 'This booking has already been paid for.');
    }

    const payment = await Payment.create({
      booking_id: booking.booking_id,
      amount: booking.total_amount,
      currency: booking.currency,
      payment_method: payment_method || 'card',
      payment_status: 'success',
      transaction_id: `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      paid_at: new Date(),
    });

    booking.booking_status = 'confirmed';
    await booking.save();

    const fullBooking = await Booking.findByPk(booking.booking_id, { include: bookingIncludes });
    res.json({
      success: true,
      message: 'Payment successful. Your booking is confirmed.',
      payment,
      booking: fullBooking,
      card_last4: card_last4 ? card_last4.slice(-4) : undefined,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { payForBooking };
