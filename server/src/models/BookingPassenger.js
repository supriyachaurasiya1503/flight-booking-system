module.exports = (sequelize, DataTypes) => {
  const BookingPassenger = sequelize.define('BookingPassenger', {
    booking_passenger_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    booking_id: { type: DataTypes.INTEGER, allowNull: false },
    passenger_id: { type: DataTypes.INTEGER, allowNull: false },
    instance_id: { type: DataTypes.INTEGER, allowNull: false },
    seat_id: { type: DataTypes.INTEGER, allowNull: false },
    class_id: { type: DataTypes.INTEGER, allowNull: false },
    fare_id: { type: DataTypes.INTEGER, allowNull: false },
  }, {
    tableName: 'booking_passengers',
    updatedAt: false,
    indexes: [{ unique: true, fields: ['instance_id', 'seat_id'] }],
  });

  return BookingPassenger;
};
