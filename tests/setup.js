const { expect } = require('chai');
const sinon = require('sinon');

// Load environment variables for testing
if (process.env.NODE_ENV === 'test') {
  require('dotenv').config({ path: '.env.test' });
}

// Make these available globally for all tests
global.expect = expect;
global.sinon = sinon;

// Test database setup function
async function setupTestDatabase() {
  const db = require('../src/models');
  const logger = require('../src/utils/logger');
  
  try {
    // Suppress logs during testing unless explicitly needed
    if (!process.env.VERBOSE_TESTS) {
      sinon.stub(console, 'log');
      sinon.stub(console, 'info');
      if (logger.info && logger.info.isSinonProxy !== true) {
        sinon.stub(logger, 'info');
      }
      if (logger.debug && logger.debug.isSinonProxy !== true) {
        sinon.stub(logger, 'debug');
      }
    }
    
    // Sync database for tests
    await db.sequelize.sync({ force: true, logging: false });
    console.log('Test database synced successfully');
    return db;
  } catch (error) {
    console.error('Failed to sync test database:', error);
    throw error;
  }
}

// Test cleanup function
async function cleanupTestDatabase() {
  const db = require('../src/models');
  
  try {
    await db.sequelize.drop({ logging: false });
    await db.sequelize.close();
    console.log('Test database cleaned up');
  } catch (error) {
    console.error('Error cleaning up test database:', error);
  }
  
  // Restore stubs
  if (!process.env.VERBOSE_TESTS) {
    sinon.restore();
  }
}

module.exports = {
  expect,
  sinon,
  setupTestDatabase,
  cleanupTestDatabase
};
