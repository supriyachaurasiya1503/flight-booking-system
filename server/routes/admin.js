const express = require('express');
const router = express.Router();
const { getDashboardStats, updateFlightStatus, createFlightInstance, getAdminFlights, getAdminBookings, cancelAdminBooking, rescheduleAdminBooking, getRescheduleRequests, approveRescheduleRequest } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { searchFlights } = require('../controllers/flightController');

router.use(protect);
router.use(adminOnly);

router.get('/stats', getDashboardStats);
router.get('/flights', getAdminFlights);
router.get('/bookings', getAdminBookings);
router.get('/reschedule-requests', getRescheduleRequests);
router.get('/reschedule-options', searchFlights);
router.put('/reschedule-requests/:id/approve', approveRescheduleRequest);
router.post('/bookings/:id/cancel', cancelAdminBooking);
router.put('/bookings/:id/reschedule', rescheduleAdminBooking);
router.post('/flights', createFlightInstance);
router.put('/flights/:id/status', updateFlightStatus);

module.exports = router;
