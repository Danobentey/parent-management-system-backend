const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Child extends Model {
    static associate(models) {
      // Child belongs to a User
      Child.belongsTo(models.User, { foreignKey: 'userId' });
      
      // A Child belongs to a Class
      Child.belongsTo(models.Class, { foreignKey: 'classID' });
      
      // A Child has many Performance records
      Child.hasMany(models.Performance, { foreignKey: 'childId' });
      
      // A Child has tuition records
      Child.hasMany(models.Tuition, { foreignKey: 'childId' });

      // A Child can belong to many Parents
      Child.belongsToMany(models.Parent, { 
        through: 'ParentChildren',
        foreignKey: 'childId',
        otherKey: 'parentId'
      });

      // A Child has many Subject records
      Child.belongsToMany(models.Subject, {
        through: 'ChildSubjects',
        foreignKey: 'childId',
        otherKey: 'subjectId'
      });
      
      // A Child has many Attendance records
      Child.hasMany(models.Attendance, { foreignKey: 'childId' });
      
      // A Child has many AttendanceRecord entries
      Child.hasMany(models.AttendanceRecord, { foreignKey: 'childId' });
      
      // A Child has many PaymentRecord entries
      Child.hasMany(models.PaymentRecord, { foreignKey: 'childId' });
      
      // A Child has many MonthStat records
      Child.hasMany(models.MonthStat, { foreignKey: 'childId' });
    }
  }

  Child.init({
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
    classID: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'classes',
        key: 'id'
      },
      onDelete: 'RESTRICT'
    },
    age: {
      type: DataTypes.BIGINT,
      allowNull: false,
      validate: {
        min: 0
      }
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: true
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    admissionDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    rollNumber: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true
    }
  }, {
    sequelize,
    modelName: 'Child',
    tableName: 'children'
  });

  return Child;
};
