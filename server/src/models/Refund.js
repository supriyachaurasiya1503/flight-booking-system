module.exports = (sequelize, DataTypes) => {
  const Refund = sequelize.define('Refund', {
    refund_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    cancellation_id: { type: DataTypes.INTEGER, allowNull: false },
    payment_id: { type: DataTypes.INTEGER, allowNull: false },
    refund_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    refund_method: { type: DataTypes.STRING(40), allowNull: false },
    refund_status: {
      type: DataTypes.ENUM('pending', 'processed', 'failed'),
      allowNull: false,
      defaultValue: 'pending',
    },
    refund_transaction_id: { type: DataTypes.STRING(60) },
    processed_by: { type: DataTypes.INTEGER },
    processed_at: { type: DataTypes.DATE },
  }, {
    tableName: 'refunds',
    updatedAt: false,
  });

  return Refund;
};
