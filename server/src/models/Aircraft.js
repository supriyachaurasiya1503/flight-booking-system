module.exports = (sequelize, DataTypes) => {
  const Aircraft = sequelize.define('Aircraft', {
    aircraft_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    airline_id: { type: DataTypes.INTEGER, allowNull: false },
    aircraft_model: { type: DataTypes.STRING(100), allowNull: false },
    registration_number: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    total_seats: { type: DataTypes.INTEGER, allowNull: false },
  }, {
    tableName: 'aircraft',
    updatedAt: false,
  });

  return Aircraft;
};
