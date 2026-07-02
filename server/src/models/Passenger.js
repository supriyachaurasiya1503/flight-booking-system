module.exports = (sequelize, DataTypes) => {
  const Passenger = sequelize.define('Passenger', {
    passenger_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    first_name: { type: DataTypes.STRING(100), allowNull: false },
    last_name: { type: DataTypes.STRING(100), allowNull: false },
    passport_number: { type: DataTypes.STRING(50) },
    date_of_birth: { type: DataTypes.DATEONLY },
    gender: { type: DataTypes.ENUM('male', 'female', 'other') },
    nationality: { type: DataTypes.STRING(80) },
  }, {
    tableName: 'passengers',
    updatedAt: false,
  });

  return Passenger;
};
