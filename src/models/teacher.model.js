const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Teacher extends Model {
    static associate(models) {
      // Teacher belongs to a User
      Teacher.belongsTo(models.User, { foreignKey: 'userId' });
      
      // A Teacher can have many Classes
      Teacher.belongsToMany(models.Class, {
        through: 'TeacherClasses',
        foreignKey: 'teacherId',
        otherKey: 'classId'
      });
      
      // A Teacher can teach many Subjects
      Teacher.belongsToMany(models.Subject, {
        through: 'TeacherSubjects',
        foreignKey: 'teacherId',
        otherKey: 'subjectId'
      });
    }
  }

  Teacher.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    totalStudent: {
      type: DataTypes.BIGINT,
      allowNull: true,
      defaultValue: 0
    }
  }, {
    sequelize,
    modelName: 'Teacher',
    tableName: 'teachers'
  });

  return Teacher;
};
