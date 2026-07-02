module.exports = (sequelize, DataTypes) => {
  const Payment = sequelize.define('Payment', {
    payment_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    booking_id: { type: DataTypes.INTEGER, allowNull: false },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'USD' },
    payment_method: { type: DataTypes.STRING(40), allowNull: false },
    payment_status: {
      type: DataTypes.ENUM('pending', 'success', 'failed', 'refunded'),
      allowNull: false,
      defaultValue: 'pending',
    },
    transaction_id: { type: DataTypes.STRING(60), allowNull: false, unique: true },
    paid_at: { type: DataTypes.DATE },
  }, {
    tableName: 'payments',
    updatedAt: false,
  });

  return Payment;
};
