const express = require('express');
const router = express.Router();
const { createBooking, getUserBookings, cancelBooking, requestReschedule } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createBooking);
router.get('/my-bookings', getUserBookings);
router.post('/:id/cancel', cancelBooking);
router.post('/:id/reschedule-request', requestReschedule);

module.exports = router;
