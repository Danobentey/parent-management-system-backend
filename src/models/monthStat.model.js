const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class MonthStat extends Model {
    static associate(models) {
      // MonthStat belongs to a Child
      MonthStat.belongsTo(models.Child, { foreignKey: 'childId' });
    }
  }

  MonthStat.init({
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
    month: {
      type: DataTypes.STRING, // Format: "January 2025"
      allowNull: false
    },
    present: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0
    },
    late: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0
    },
    absent: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0
    },
    rate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0
    }
  }, {
    sequelize,
    modelName: 'MonthStat',
    tableName: 'month_stats',
    hooks: {
      // Calculate rate when creating or updating
      beforeCreate: (monthStat) => {
        const total = monthStat.present + monthStat.late + monthStat.absent;
        if (total > 0) {
          monthStat.rate = ((monthStat.present + monthStat.late) / total) * 100;
        }
      },
      beforeUpdate: (monthStat) => {
        const total = monthStat.present + monthStat.late + monthStat.absent;
        if (total > 0) {
          monthStat.rate = ((monthStat.present + monthStat.late) / total) * 100;
        }
      }
    }
  });

  return MonthStat;
};
