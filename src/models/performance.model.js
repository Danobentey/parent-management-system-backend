const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Performance extends Model {
    static associate(models) {
      // Performance belongs to a Child
      Performance.belongsTo(models.Child, { foreignKey: 'childId' });
      
      // Performance is for a Subject
      Performance.belongsTo(models.Subject, { foreignKey: 'subjectId' });
      
      // Performance has an Attendance record
      Performance.belongsTo(models.Attendance, { foreignKey: 'attendanceId' });
    }
  }

  Performance.init({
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
    subjectId: {
      type: DataTypes.BIGINT,
      allowNull: true,
      references: {
        model: 'subjects',
        key: 'id'
      },
      onDelete: 'SET NULL'
    },
    overallGrade: {
      type: DataTypes.STRING, // For grades like A+, B-, etc.
      allowNull: true
    },
    attendanceId: {
      type: DataTypes.BIGINT,
      allowNull: true,
      references: {
        model: 'attendances',
        key: 'id'
      },
      onDelete: 'SET NULL'
    },
    rank: {
      type: DataTypes.BIGINT,
      allowNull: true
    },
    term: {
      type: DataTypes.STRING,
      allowNull: false
    },
    assessmentType: {
      type: DataTypes.ENUM('quiz', 'homework', 'exam', 'project', 'attendance'),
      allowNull: true
    },
    score: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      validate: {
        min: 0
      }
    },
    maxScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      validate: {
        min: 0
      }
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    comments: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Performance',
    tableName: 'performances'
  });

  return Performance;
};
