/**
 * Migration to create ClassSubjects table
 * This table links classes, subjects, and teachers
 */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('classSubjects', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      classId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'classes',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      subjectId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'subjects',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      teacherId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'teachers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      teacherName: {
        type: Sequelize.STRING,
        allowNull: true
      },
      schedule: {
        type: Sequelize.JSON,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Add index for quick lookups
    await queryInterface.addIndex('classSubjects', ['classId', 'subjectId'], {
      unique: true,
      name: 'unique_class_subject'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('classSubjects');
  }
};
