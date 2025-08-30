const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Subject extends Model {
    static associate(models) {
      // A Subject can be taught by many Teachers
      Subject.belongsToMany(models.Teacher, {
        through: 'TeacherSubjects',
        foreignKey: 'subjectId',
        otherKey: 'teacherId'
      });
      
      // A Subject is taken by many Children
      Subject.belongsToMany(models.Child, {
        through: 'ChildSubjects',
        foreignKey: 'subjectId',
        otherKey: 'childId'
      });
      
      // A Subject is managed by Admin
      Subject.belongsToMany(models.Admin, {
        through: 'AdminSubjects',
        foreignKey: 'subjectId',
        otherKey: 'adminId'
      });
      
      // Subject has many Performance records
      Subject.hasMany(models.Performance, { foreignKey: 'subjectId' });
      
      // Subject has one main Teacher
      Subject.belongsTo(models.Teacher, { 
        as: 'mainTeacher', 
        foreignKey: 'teacherId' 
      });
    }
  }

  Subject.init({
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
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    teacherId: {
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
    trend: {
      type: DataTypes.ENUM('up', 'down', 'stable'),
      allowNull: true
    },
    lastUpdated: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Subject',
    tableName: 'subjects',
    hooks: {
      beforeSave: (subject) => {
        subject.lastUpdated = new Date();
      }
    }
  });

  return Subject;
};
