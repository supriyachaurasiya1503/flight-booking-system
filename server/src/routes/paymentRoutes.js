const express = require('express');
const { protect } = require('../middleware/auth');
const { payForBooking } = require('../controllers/paymentController');

const router = express.Router();

router.use(protect);
router.post('/:bookingId/pay', payForBooking);

module.exports = router;
