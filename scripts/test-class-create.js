require('dotenv').config();
const { sequelize } = require('../src/config/database');
const db = require('../src/models');
const logger = require('../src/utils/logger');

/**
 * Simple script to test creating a class
 */
async function testCreateClass() {
  try {
    // Connect to database
    await sequelize.authenticate();
    logger.info('Database connected successfully');
    
    // Try to create a class
    const classData = {
      name: 'Test Class',
      grade: '1st Grade',
      section: 'A',
      academicYear: '2024-2025'
    };
    
    logger.info('Attempting to create class with data:', classData);
    const newClass = await db.Class.create(classData);
    
    logger.info('Class created successfully:', newClass.toJSON());
    
    process.exit(0);
  } catch (error) {
    logger.error('Test failed:', error);
    process.exit(1);
  }
}

testCreateClass();
