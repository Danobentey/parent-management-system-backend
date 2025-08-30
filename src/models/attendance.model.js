const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Attendance extends Model {
    static associate(models) {
      // Attendance belongs to a Child
      Attendance.belongsTo(models.Child, { foreignKey: 'childId' });
      
      // Attendance belongs to a Class
      Attendance.belongsTo(models.Class, { foreignKey: 'classId' });
      
      // Attendance has many AttendanceRecords
      Attendance.hasMany(models.AttendanceRecord, { foreignKey: 'attendanceId', as: 'records' });
    }
  }

  Attendance.init({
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
    classId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'classes',
        key: 'id'
      }
    },
    totalDays: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0
    },
    lateDays: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0
    },
    presentDays: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0
    },
    absentDays: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0
    },
    attendanceRate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0
    }
  }, {
    sequelize,
    modelName: 'Attendance',
    tableName: 'attendances',
    hooks: {
      // Calculate attendance rate when creating or updating
      beforeCreate: (attendance) => {
        if (attendance.totalDays > 0) {
          attendance.attendanceRate = ((attendance.presentDays + attendance.lateDays) / attendance.totalDays) * 100;
        }
      },
      beforeUpdate: (attendance) => {
        if (attendance.totalDays > 0) {
          attendance.attendanceRate = ((attendance.presentDays + attendance.lateDays) / attendance.totalDays) * 100;
        }
      }
    }
  });

  return Attendance;
};
