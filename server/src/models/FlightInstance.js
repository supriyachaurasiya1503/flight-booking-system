module.exports = (sequelize, DataTypes) => {
  const FlightInstance = sequelize.define('FlightInstance', {
    instance_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    schedule_id: { type: DataTypes.INTEGER, allowNull: false },
    flight_date: { type: DataTypes.DATEONLY, allowNull: false },
    actual_departure: { type: DataTypes.DATE },
    actual_arrival: { type: DataTypes.DATE },
    status: {
      type: DataTypes.ENUM('scheduled', 'delayed', 'departed', 'arrived', 'cancelled'),
      allowNull: false,
      defaultValue: 'scheduled',
    },
    gate_number: { type: DataTypes.STRING(10) },
  }, {
    tableName: 'flight_instances',
    indexes: [{ unique: true, fields: ['schedule_id', 'flight_date'] }],
  });

  return FlightInstance;
};
