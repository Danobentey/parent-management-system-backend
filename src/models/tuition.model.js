const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Tuition extends Model {
    static associate(models) {
      // Tuition belongs to a Child
      Tuition.belongsTo(models.Child, { foreignKey: 'childId' });
      
      // Tuition has many PaymentRecords
      Tuition.hasMany(models.PaymentRecord, { foreignKey: 'tuitionId', as: 'records' });
    }
  }

  Tuition.init({
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false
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
    totalFees: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    paidAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    pendingAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    term: {
      type: DataTypes.STRING,
      allowNull: false
    },
    academicYear: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Tuition',
    tableName: 'tuitions',
    hooks: {
      // Calculate pendingAmount when creating or updating
      beforeCreate: (tuition) => {
        tuition.pendingAmount = tuition.totalFees - tuition.paidAmount;
      },
      beforeUpdate: (tuition) => {
        if (tuition.changed('totalFees') || tuition.changed('paidAmount')) {
          tuition.pendingAmount = tuition.totalFees - tuition.paidAmount;
        }
      }
    }
  });

  return Tuition;
};
