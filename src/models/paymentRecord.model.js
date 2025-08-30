const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class PaymentRecord extends Model {
    static associate(models) {
      // A PaymentRecord belongs to a Tuition
      PaymentRecord.belongsTo(models.Tuition, { foreignKey: 'tuitionId' });
      
      // A PaymentRecord belongs to a Child
      PaymentRecord.belongsTo(models.Child, { foreignKey: 'childId' });
      
      // A PaymentRecord has many PaymentTransactions
      PaymentRecord.hasMany(models.PaymentTransaction, { 
        foreignKey: 'paymentRecordId',
        as: 'transactions'
      });
    }
  }

  PaymentRecord.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    tuitionId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'tuitions',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    childId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'children',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    term: {
      type: DataTypes.STRING,
      allowNull: false
    },
    academicYear: {
      type: DataTypes.STRING,
      allowNull: false
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    paidAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    status: {
      type: DataTypes.ENUM('paid', 'pending', 'partially-paid', 'overdue'),
      allowNull: false,
      defaultValue: 'pending'
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    paidDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    lastPaymentDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: true
    },
    lastPaymentMethod: {
      type: DataTypes.STRING,
      allowNull: true
    },
    partiallyPaid: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  }, {
    sequelize,
    modelName: 'PaymentRecord',
    tableName: 'payment_records'
  });

  return PaymentRecord;
};
