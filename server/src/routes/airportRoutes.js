const express = require('express');
const { listAirports, listAirlines } = require('../controllers/airportController');

const router = express.Router();

router.get('/airports', listAirports);
router.get('/airlines', listAirlines);

module.exports = router;
