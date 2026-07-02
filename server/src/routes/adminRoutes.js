const express = require('express');
const { protect, adminOnly } = require('../middleware/auth');
const admin = require('../controllers/adminController');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', admin.getDashboardStats);

router.post('/airports', admin.createAirport);
router.put('/airports/:id', admin.updateAirport);
router.delete('/airports/:id', admin.deleteAirport);

router.post('/airlines', admin.createAirline);
router.put('/airlines/:id', admin.updateAirline);
router.delete('/airlines/:id', admin.deleteAirline);

router.get('/aircraft', admin.listAircraft);
router.post('/aircraft', admin.createAircraft);
router.delete('/aircraft/:id', admin.deleteAircraft);

router.get('/routes', admin.listRoutes);
router.post('/routes', admin.createRoute);
router.delete('/routes/:id', admin.deleteRoute);

router.get('/schedules', admin.listSchedules);
router.post('/schedules', admin.createSchedule);
router.put('/schedules/:id', admin.updateSchedule);
router.delete('/schedules/:id', admin.deleteSchedule);

router.put('/flight-instances/:id', admin.updateFlightInstanceStatus);

router.get('/seat-classes', admin.listSeatClasses);

router.get('/bookings', admin.listAllBookings);

module.exports = router;
