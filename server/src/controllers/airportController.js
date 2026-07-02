const { Airport, Airline } = require('../models');

async function listAirports(req, res, next) {
  try {
    const airports = await Airport.findAll({ order: [['city', 'ASC']] });
    res.json({ success: true, airports });
  } catch (err) {
    next(err);
  }
}

async function listAirlines(req, res, next) {
  try {
    const airlines = await Airline.findAll({ order: [['airline_name', 'ASC']] });
    res.json({ success: true, airlines });
  } catch (err) {
    next(err);
  }
}

module.exports = { listAirports, listAirlines };
