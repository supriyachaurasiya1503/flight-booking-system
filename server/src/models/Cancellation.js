module.exports = (sequelize, DataTypes) => {
  const Cancellation = sequelize.define('Cancellation', {
    cancellation_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    booking_id: { type: DataTypes.INTEGER, allowNull: false },
    reason: { type: DataTypes.STRING(255) },
    cancelled_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    cancelled_by: { type: DataTypes.INTEGER, allowNull: false },
  }, {
    tableName: 'cancellations',
    updatedAt: false,
  });

  return Cancellation;
};
