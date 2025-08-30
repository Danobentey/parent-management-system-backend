const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Admin extends Model {
    static associate(models) {
      // Admin belongs to a User
      Admin.belongsTo(models.User, { foreignKey: 'userId' });
      
      // Admin can manage all classes
      Admin.belongsToMany(models.Class, {
        through: 'AdminClasses',
        foreignKey: 'adminId',
        otherKey: 'classId'
      });
      
      // Admin can manage all subjects
      Admin.belongsToMany(models.Subject, {
        through: 'AdminSubjects',
        foreignKey: 'adminId',
        otherKey: 'subjectId'
      });
    }
  }

  Admin.init({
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
    modelName: 'Admin',
    tableName: 'admins'
  });

  return Admin;
};
