const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class PaymentTransaction extends Model {
    static associate(models) {
      // A PaymentTransaction belongs to a PaymentRecord
      PaymentTransaction.belongsTo(models.PaymentRecord, {
        foreignKey: 'paymentRecordId',
        as: 'paymentRecord'
      });
    }
  }
  
  PaymentTransaction.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    paymentRecordId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'payment_records',
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    amount: {
      type: DataTypes.FLOAT,
      allowNull: false,
      validate: {
        min: 0
      }
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [['credit_card', 'bank_transfer', 'mobile_money', 'cash']]
      }
    },
    paymentDetails: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    transactionReference: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'completed', 'failed', 'refunded']]
      }
    },
    transactionDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'PaymentTransaction',
    tableName: 'payment_transactions'
  });

  return PaymentTransaction;
};
