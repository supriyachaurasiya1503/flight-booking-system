module.exports = (sequelize, DataTypes) => {
  const Airline = sequelize.define('Airline', {
    airline_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    airline_code: { type: DataTypes.STRING(10), allowNull: false, unique: true },
    airline_name: { type: DataTypes.STRING(150), allowNull: false },
    country: { type: DataTypes.STRING(80) },
    contact_info: { type: DataTypes.STRING(150) },
  }, {
    tableName: 'airlines',
    updatedAt: false,
  });

  return Airline;
};
