module.exports = (sequelize, DataTypes) => {
  const Fare = sequelize.define('Fare', {
    fare_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    schedule_id: { type: DataTypes.INTEGER, allowNull: false },
    class_id: { type: DataTypes.INTEGER, allowNull: false },
    base_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    tax_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'USD' },
    valid_from: { type: DataTypes.DATEONLY, allowNull: false },
    valid_until: { type: DataTypes.DATEONLY, allowNull: false },
  }, {
    tableName: 'fares',
    updatedAt: false,
  });

  return Fare;
};
