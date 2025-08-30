require('dotenv').config();
const db = require('../src/models');
const logger = require('../src/utils/logger');

/**
 * Script to create additional classes in the database
 * Usage: node scripts/create-classes.js
 */
async function createClasses() {
  try {
    logger.info('Starting creation of additional classes...');

    // Classes to create
    const classesToCreate = [
      // Class 1 should already exist from initial seeding
      {
        name: 'Class 2-A',
        grade: '2',
        section: 'A',
        academicYear: new Date().getFullYear().toString()
      },
      {
        name: 'Class 3-A',
        grade: '3',
        section: 'A',
        academicYear: new Date().getFullYear().toString()
      },
      {
        name: 'Class 4-A',
        grade: '4',
        section: 'A',
        academicYear: new Date().getFullYear().toString()
      },
      {
        name: 'Class 5-A',
        grade: '5',
        section: 'A',
        academicYear: new Date().getFullYear().toString()
      }
    ];

    // Create each class
    for (const classData of classesToCreate) {
      // Check if class already exists
      const existingClass = await db.Class.findOne({
        where: { name: classData.name }
      });

      if (!existingClass) {
        // Create the class
        const newClass = await db.Class.create(classData);
        logger.info(`Created class: ${classData.name} with ID: ${newClass.id}`);
      } else {
        logger.info(`Class already exists: ${classData.name} with ID: ${existingClass.id}`);
      }
    }

    // Get all classes to verify
    const allClasses = await db.Class.findAll({
      attributes: ['id', 'name', 'grade', 'section']
    });
    
    logger.info('All available classes:');
    allClasses.forEach(cls => {
      logger.info(`ID: ${cls.id}, Name: ${cls.name}, Grade: ${cls.grade}, Section: ${cls.section}`);
    });

    logger.info('Classes creation completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Failed to create classes:', error);
    process.exit(1);
  }
}

// Run the function
createClasses();
