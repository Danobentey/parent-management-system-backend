require('dotenv').config();
const { sequelize } = require('../src/config/database');
const db = require('../src/models');
const logger = require('../src/utils/logger');

/**
 * Simplified script to create test parent data
 */
async function createTestParentSimplified() {
  try {
    logger.info('Creating test parent with child...');
    
    // Step 1: Create a class
    const testClass = await db.Class.create({
      name: 'Class 5A',
      grade: '5th Grade',
      section: 'A',
      academicYear: '2024-2025'
    });
    logger.info('Created class:', testClass.name);
    
    // Step 2: Create a parent user
    const parentUser = await db.User.create({
      firstName: 'Test',
      lastName: 'Parent',
      email: 'parent@example.com',
      password: 'password123',
      role: 'parent'
    });
    
    // Step 3: Create parent profile
    const parent = await db.Parent.create({
      userId: parentUser.id,
      phone: '555-123-4567',
      address: '123 Parent St, Testville, TS 12345'
    });
    logger.info('Created parent:', parentUser.firstName, parentUser.lastName);
    
    // Step 4: Create child user
    const childUser = await db.User.create({
      firstName: 'Test',
      lastName: 'Child',
      email: 'child@example.com',
      password: 'password123',
      role: 'child'
    });
    
    // Step 5: Create child profile
    const child = await db.Child.create({
      userId: childUser.id,
      age: 10,
      classID: testClass.id
    });
    logger.info('Created child:', childUser.firstName, childUser.lastName);
    
    // Step 6: Link child to parent
    await parent.addChild(child);
    logger.info('Linked child to parent');
    
    logger.info('Test data created successfully!');
    logger.info('Parent login credentials: parent@example.com / password123');
    
    process.exit(0);
  } catch (error) {
    logger.error('Failed to create test data:', error);
    process.exit(1);
  }
}

createTestParentSimplified();
