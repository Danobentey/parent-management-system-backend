const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import logger
const logger = require('./utils/logger');

// Import database config
const { sequelize, testConnection } = require('./config/database');
const db = require('./models');
const { initializeDatabase } = require('./config/db-init');

// Import Swagger
const { swaggerSpec, swaggerUi } = require('./config/swagger');

// Import routes index
const routes = require('./routes');

// Import error middleware
const errorMiddleware = require('./middlewares/error.middleware');
const { AppError } = require('./utils/error.utils');

// Initialize express app
const app = express();

// Set security HTTP headers
app.use(helmet());

// HTTP request logging using morgan and our logger
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined', { 
  stream: logger.stream 
}));

// CORS middleware
app.use(cors());

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API documentation routes
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }'
}));

// API JSON documentation for programmatic access
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// API routes
app.use('/api', routes);

// Handle undefined routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global error handling middleware
app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 3000;

// Test database connection before starting the server
const startServer = async () => {
  try {
    // Try to connect to the database, but don't stop the server if it fails
    try {
      // Test database connection
      await testConnection();
      
      // Initialize database (create tables if they don't exist)
      await initializeDatabase(false); // Pass true to force recreation of tables
    } catch (dbError) {
      logger.warn(`Database connection failed: ${dbError.message}`);
      logger.warn('Running in limited mode without database access');
    }
    
    // Start server regardless of database connection
    app.listen(PORT, () => {
      logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
