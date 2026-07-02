module.exports = (sequelize, DataTypes) => {
  const FlightSchedule = sequelize.define('FlightSchedule', {
    schedule_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    airline_id: { type: DataTypes.INTEGER, allowNull: false },
    route_id: { type: DataTypes.INTEGER, allowNull: false },
    aircraft_id: { type: DataTypes.INTEGER, allowNull: false },
    flight_number: { type: DataTypes.STRING(10), allowNull: false },
    departure_time: { type: DataTypes.TIME, allowNull: false },
    arrival_time: { type: DataTypes.TIME, allowNull: false },
    frequency: { type: DataTypes.STRING(100), allowNull: false },
    valid_from: { type: DataTypes.DATEONLY, allowNull: false },
    valid_until: { type: DataTypes.DATEONLY, allowNull: false },
  }, {
    tableName: 'flight_schedules',
    updatedAt: false,
  });

  return FlightSchedule;
};
