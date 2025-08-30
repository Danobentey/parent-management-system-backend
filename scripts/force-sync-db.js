/**
 * Script to force sync the database schema
 * Run with: node scripts/force-sync-db.js
 */

const { sequelize } = require('../src/config/database');
const db = require('../src/models');
const logger = require('../src/utils/logger');

async function forceSyncDatabase() {
  try {
    console.log('Starting database force sync...');
    
    // Force sync all models (this will drop tables and recreate them)
    await sequelize.sync({ force: true });
    
    console.log('Database force sync completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Failed to force sync database:', error);
    process.exit(1);
  }
}

// Run the function
forceSyncDatabase();
