const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Parent extends Model {
    static associate(models) {
      // Parent belongs to a User
      Parent.belongsTo(models.User, { foreignKey: 'userId' });
      
      // A Parent can have many Children
      Parent.belongsToMany(models.Child, {
        through: 'ParentChildren',
        foreignKey: 'parentId',
        otherKey: 'childId'
      });
    }
  }

  Parent.init({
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
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        is: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,4}[-\s.]?[0-9]{1,9}$/
      }
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Parent',
    tableName: 'parents'
  });

  return Parent;
};
