const express = require('express');
const router = express.Router();
const { getAirports, searchFlights, getFlightInstanceDetails } = require('../controllers/flightController');

router.get('/airports', getAirports);
router.get('/search', searchFlights);
router.get('/instance/:id', getFlightInstanceDetails);

module.exports = router;
