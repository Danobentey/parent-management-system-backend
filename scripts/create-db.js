require('dotenv').config();
const { Client } = require('pg');
const logger = require('../src/utils/logger');

/**
 * Script to create a PostgreSQL database if it doesn't exist
 * Usage: node scripts/create-db.js
 */
async function createDatabase() {
  // Connect to postgres to create database
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres' // Connect to default postgres database
  });

  try {
    logger.info('Connecting to PostgreSQL to create database...');
    await client.connect();
    
    // Check if database exists
    const checkResult = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [process.env.DB_NAME]
    );

    // Create database if it doesn't exist
    if (checkResult.rowCount === 0) {
      logger.info(`Database "${process.env.DB_NAME}" does not exist. Creating...`);
      
      // Create database - need to escape the database name to avoid SQL injection
      await client.query(`CREATE DATABASE "${process.env.DB_NAME}"`);
      
      logger.info(`Database "${process.env.DB_NAME}" created successfully`);
    } else {
      logger.info(`Database "${process.env.DB_NAME}" already exists`);
    }

    process.exit(0);
  } catch (error) {
    logger.error('Failed to create database:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run the create database function
createDatabase();
