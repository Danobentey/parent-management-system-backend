const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class AttendanceRecord extends Model {
    static associate(models) {
      // AttendanceRecord belongs to a Child
      AttendanceRecord.belongsTo(models.Child, { foreignKey: 'childId' });
      
      // AttendanceRecord belongs to an Attendance
      AttendanceRecord.belongsTo(models.Attendance, { foreignKey: 'attendanceId' });
    }
  }

  AttendanceRecord.init({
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
    attendanceId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'attendances',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('present', 'absent', 'late'),
      allowNull: false,
      defaultValue: 'present'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    timeIn: {
      type: DataTypes.STRING, // Format: "07:45"
      allowNull: true
    },
    timeOut: {
      type: DataTypes.STRING, // Format: "15:30"
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'AttendanceRecord',
    tableName: 'attendance_records'
  });

  return AttendanceRecord;
};
