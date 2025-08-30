const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Class extends Model {
    static associate(models) {
      // A Class has many Children
      Class.hasMany(models.Child, { 
        foreignKey: 'classID',
        as: 'childList' 
      });
      
      // A Class has many Teachers
      Class.belongsToMany(models.Teacher, {
        through: 'TeacherClasses',
        foreignKey: 'classId',
        otherKey: 'teacherId'
      });
      
      // A Class is managed by Admin
      Class.belongsToMany(models.Admin, {
        through: 'AdminClasses',
        foreignKey: 'classId',
        otherKey: 'adminId'
      });
      
      // Class has a main Teacher (class teacher)
      Class.belongsTo(models.Teacher, { 
        as: 'classTeacher', 
        foreignKey: 'teacherID' 
      });
    }
  }

  Class.init({
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    teacherID: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'teachers',
        key: 'id'
      },
      onDelete: 'SET NULL'
    },
    grade: {
      type: DataTypes.STRING,
      allowNull: true
    },
    section: {
      type: DataTypes.STRING,
      allowNull: true
    },
    academicYear: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Class',
    tableName: 'classes'
  });

  return Class;
};
