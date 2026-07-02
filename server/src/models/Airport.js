module.exports = (sequelize, DataTypes) => {
  const Airport = sequelize.define('Airport', {
    airport_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    airport_code: { type: DataTypes.STRING(10), allowNull: false, unique: true },
    airport_name: { type: DataTypes.STRING(150), allowNull: false },
    city: { type: DataTypes.STRING(100), allowNull: false },
    country: { type: DataTypes.STRING(80), allowNull: false },
    timezone: { type: DataTypes.STRING(60) },
  }, {
    tableName: 'airports',
    updatedAt: false,
  });

  return Airport;
};
