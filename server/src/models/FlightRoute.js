module.exports = (sequelize, DataTypes) => {
  const FlightRoute = sequelize.define('FlightRoute', {
    route_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    source_airport_id: { type: DataTypes.INTEGER, allowNull: false },
    destination_airport_id: { type: DataTypes.INTEGER, allowNull: false },
    distance_km: { type: DataTypes.DECIMAL(8, 2) },
    estimated_duration_minutes: { type: DataTypes.INTEGER },
  }, {
    tableName: 'flight_routes',
    updatedAt: false,
  });

  return FlightRoute;
};
