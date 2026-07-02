module.exports = (sequelize, DataTypes) => {
  const SeatClass = sequelize.define('SeatClass', {
    class_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    class_name: { type: DataTypes.STRING(50), allowNull: false },
    class_code: { type: DataTypes.STRING(10), allowNull: false, unique: true },
    baggage_allowance_kg: { type: DataTypes.INTEGER },
    meal_service: { type: DataTypes.BOOLEAN, defaultValue: false },
    priority_boarding: { type: DataTypes.BOOLEAN, defaultValue: false },
    seat_pitch_inches: { type: DataTypes.INTEGER },
  }, {
    tableName: 'seat_classes',
    updatedAt: false,
  });

  return SeatClass;
};
