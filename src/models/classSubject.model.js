const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize, Sequelize) => {
  class ClassSubject extends Model {
    static associate(models) {
      // Define associations
      ClassSubject.belongsTo(models.Class, {
        foreignKey: 'classId'
      });
      
      ClassSubject.belongsTo(models.Subject, {
        foreignKey: 'subjectId'
      });
      
      ClassSubject.belongsTo(models.Teacher, {
        foreignKey: 'teacherId',
        as: 'Teacher'
      });
    }
  }
  
  ClassSubject.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    classId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'classes',
        key: 'id'
      },
      onDelete: 'NO ACTION',
      onUpdate: 'CASCADE'
    },
    subjectId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'subjects',
        key: 'id'
      },
      onDelete: 'NO ACTION',
      onUpdate: 'CASCADE'
    },
    teacherId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    teacherName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    schedule: {
      type: DataTypes.JSON,
      allowNull: true
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    tableName: 'classSubjects',
    modelName: 'ClassSubject'
  });
  
  return ClassSubject;
};
