module.exports = (sequelize, DataTypes) => {
  const Seat = sequelize.define('Seat', {
    seat_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    aircraft_id: { type: DataTypes.INTEGER, allowNull: false },
    class_id: { type: DataTypes.INTEGER, allowNull: false },
    seat_number: { type: DataTypes.STRING(10), allowNull: false },
    seat_row: { type: DataTypes.STRING(5), allowNull: false },
    seat_column: { type: DataTypes.STRING(5), allowNull: false },
    is_window: { type: DataTypes.BOOLEAN, defaultValue: false },
    is_aisle: { type: DataTypes.BOOLEAN, defaultValue: false },
    is_emergency_exit: { type: DataTypes.BOOLEAN, defaultValue: false },
  }, {
    tableName: 'seats',
    updatedAt: false,
    indexes: [{ unique: true, fields: ['aircraft_id', 'seat_number'] }],
  });

  return Seat;
};
