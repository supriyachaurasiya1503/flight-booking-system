const express = require('express');
const { searchFlights, getSeatMap, getFlightInstance } = require('../controllers/flightController');

const router = express.Router();

router.get('/search', searchFlights);
router.get('/instance/:instanceId', getFlightInstance);
router.get('/instance/:instanceId/seats', getSeatMap);

module.exports = router;
