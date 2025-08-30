require('dotenv').config();
const path = require('path');
const { sequelize } = require('../src/config/database');
const { Umzug, SequelizeStorage } = require('umzug');
const logger = require('../src/utils/logger');

/**
 * Script to reset and initialize the database using migrations
 * Usage: node scripts/reset-db.js
 */
async function resetDatabase() {
  try {
    logger.info('Starting database reset...');
    
    // Drop all tables (force reset)
    await sequelize.drop();
    logger.info('Dropped all tables');
    
    // Create migrations table and apply migrations
    const umzug = new Umzug({
      migrations: { glob: path.join(__dirname, '../migrations/*.js') },
      context: sequelize.getQueryInterface(),
      storage: new SequelizeStorage({ sequelize }),
      logger: console,
    });
    
    // Run migrations
    logger.info('Applying migrations...');
    await umzug.up();
    logger.info('Migrations completed');
    
    logger.info('Database reset completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Failed to reset database:', error);
    process.exit(1);
  }
}

// Run the reset function
resetDatabase();
