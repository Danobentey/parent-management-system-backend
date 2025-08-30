const { sequelize } = require('../config/database');
const db = require('../models');
const logger = require('../utils/logger');

/**
 * Initialize the database by creating tables if they don't exist
 * This function checks if the required tables exist and creates them if they don't
 */
const initializeDatabase = async (force = false) => {
  try {
    const syncOptions = { 
      force: force, // When true, drops tables before recreating them
      alter: !force && process.env.NODE_ENV === 'development' // Apply migrations in development when not forcing
    };

    logger.info(`Initializing database with options: ${JSON.stringify(syncOptions)}`);

    // Sync all models
    await sequelize.sync(syncOptions);
    logger.info('Database tables created or verified successfully');

    // Add default data if needed (e.g. admin user)
    await seedDefaultData();

    return true;
  } catch (error) {
    logger.error('Failed to initialize database:', error);
    throw error;
  }
};

/**
 * Seed the database with default data
 */
const seedDefaultData = async () => {
  try {
    // Check if admin user exists
    const adminCount = await db.User.count({
      where: { email: 'admin@example.com' }
    });

    // Create admin user if it doesn't exist
    if (adminCount === 0) {
      logger.info('Creating default admin user');
      const adminUser = await db.User.create({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@example.com',
        password: 'Admin123!', // Will be hashed by the model hooks
        role: 'admin'
      });
      
      // Create admin profile
      await db.Admin.create({
        id: adminUser.id,
        userId: adminUser.id,
        department: 'Administration'
      });
      
      logger.info('Default admin user created');
    }
    
    // Check if default class exists
    const classCount = await db.Class.count();
    if (classCount === 0) {
      logger.info('Creating default class');
      await db.Class.create({
        name: 'Class 1-A',
        grade: '1',
        section: 'A',
        academicYear: new Date().getFullYear().toString()
      });
      logger.info('Default class created');
    }
    
    // Check if default subject exists
    const subjectCount = await db.Subject.count();
    if (subjectCount === 0) {
      logger.info('Creating default subjects');
      await db.Subject.create({
        name: 'Mathematics',
        description: 'Basic mathematics including arithmetic, algebra, and geometry'
      });
      
      await db.Subject.create({
        name: 'Science',
        description: 'Introduction to scientific concepts and methods'
      });
      
      await db.Subject.create({
        name: 'Language Arts',
        description: 'Reading, writing, and language skills'
      });
      
      logger.info('Default subjects created');
    }
  } catch (error) {
    logger.warn('Failed to seed default data:', error);
    // Continue without failing the entire initialization
  }
};

module.exports = {
  initializeDatabase
};
