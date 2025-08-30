const { AppError } = require('../utils/error.utils');
const logger = require('../utils/logger');

/**
 * Development environment error handler
 * Sends detailed error information in development
 */
const sendErrorDev = (err, res) => {
  return res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    error: {
      name: err.name,
      code: err.code,
      statusCode: err.statusCode
    },
    stack: err.stack,
    timestamp: new Date().toISOString()
  });
};

/**
 * Production environment error handler
 * Sends safe error information in production
 */
const sendErrorProd = (err, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    const errorResponse = {
      status: err.status,
      message: err.message,
      timestamp: new Date().toISOString()
    };
    
    // Include any additional error metadata if it exists
    if (err.code) {
      errorResponse.error = {
        code: err.code
      };
      
      // Include fields property if it exists
      if (err.fields) {
        errorResponse.error.fields = err.fields;
      }
      
      // Include field property if it exists
      if (err.field) {
        errorResponse.error.field = err.field;
      }
      
      // Include details if they exist
      if (err.details) {
        errorResponse.error.details = err.details;
      }
    }
    
    return res.status(err.statusCode).json(errorResponse);
  } else {
    // Programming or other unknown error: don't leak error details
    logger.error(`Unhandled error: ${err.message}`, { 
      error: {
        name: err.name,
        code: err.code,
        statusCode: err.statusCode
      }, 
      stack: err.stack 
    });
    
    return res.status(500).json({
      status: 'error',
      message: 'Something went wrong',
      timestamp: new Date().toISOString()
    });
  }
};

/**
 * Handle Sequelize validation errors
 */
const handleSequelizeValidationError = (err) => {
  const fields = {};
  
  // Extract field-specific validation errors
  if (err.errors && Array.isArray(err.errors)) {
    err.errors.forEach(e => {
      fields[e.path] = e.message;
    });
  }
  
  const message = `Invalid input data: ${err.errors.map(e => e.message).join(', ')}`;
  return new AppError(message, 400, { 
    code: 'VALIDATION_ERROR',
    details: fields
  });
};

/**
 * Handle Sequelize unique constraint errors
 */
const handleSequelizeUniqueConstraintError = (err) => {
  const field = err.errors && err.errors[0] ? err.errors[0].path : 'field';
  const value = err.errors && err.errors[0] ? err.errors[0].value : '';
  
  // Get more specific error message based on the field
  let errorMessage = `Duplicate value: The ${field} '${value}' is already in use`;
  
  // Add more specific messages for known unique fields
  if (field === 'name' && err.parent && err.parent.table === 'classes') {
    errorMessage = `A class with the name '${value}' already exists`;
  }
  
  return new AppError(errorMessage, 400, {
    code: 'UNIQUE_CONSTRAINT_ERROR',
    field,
    value
  });
};

/**
 * Handle Sequelize foreign key constraint errors
 */
const handleSequelizeForeignKeyError = (err) => {
  const constraint = err.original && err.original.constraint ? err.original.constraint : 'unknown';
  let message = `Foreign key constraint violation: ${constraint}`;
  let details = null;
  
  // Provide more helpful messages based on the constraint
  if (constraint === 'children_classID_fkey') {
    message = 'Cannot delete class: There are still students assigned to this class';
    details = 'Students must be reassigned or removed before deleting the class';
  } else if (constraint.includes('fkey')) {
    // Generic foreign key message
    const parts = constraint.split('_');
    if (parts.length >= 2) {
      const table = parts[0];
      message = `Cannot perform this operation: There are related records in the ${table} table`;
    }
  }
  
  return new AppError(message, 400, {
    code: 'FOREIGN_KEY_CONSTRAINT',
    constraint,
    details
  });
};

/**
 * Handle JWT errors
 */
const handleJWTError = () => new AppError('Invalid token. Please log in again', 401, {
  code: 'INVALID_TOKEN'
});

const handleJWTExpiredError = () => new AppError('Your token has expired. Please log in again', 401, {
  code: 'EXPIRED_TOKEN'
});

/**
 * Global error handling middleware
 */
module.exports = (err, req, res, next) => {
  // Make sure the error has a status code and status
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';
  
  // Log all errors
  if (err.statusCode >= 500) {
    logger.error(`${err.statusCode} - ${err.message}`, { 
      path: req.path, 
      method: req.method, 
      stack: err.stack,
      body: req.body
    });
  } else {
    logger.warn(`${err.statusCode} - ${err.message}`, { 
      path: req.path, 
      method: req.method,
      body: req.body 
    });
  }

  // Different handling based on environment
  if (process.env.NODE_ENV === 'development') {
    // In development, send detailed error info
    return sendErrorDev(err, res);
  } else {
    // In production, clean up errors
    let error = { ...err };
    error.message = err.message;
    error.statusCode = err.statusCode;
    error.status = err.status;

    // Handle specific error types
    if (err.name === 'SequelizeValidationError') error = handleSequelizeValidationError(err);
    if (err.name === 'SequelizeUniqueConstraintError') error = handleSequelizeUniqueConstraintError(err);
    if (err.name === 'UniqueConstraintError') {
      // This comes from our custom error in services
      error = new AppError(err.message, 400, {
        code: err.code || 'UNIQUE_CONSTRAINT_ERROR',
        field: err.field,
        value: err.value
      });
    }
    if (err.name === 'JsonWebTokenError') error = handleJWTError();
    if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();
    if (err.name === 'SequelizeDatabaseError') {
      // Handle Postgres specific errors
      if (err.original) {
        switch (err.original.code) {
          case '23505': // Unique constraint violation
            error = new AppError(`Duplicate field value: ${err.original.detail}`, 400, {
              code: 'UNIQUE_CONSTRAINT_ERROR',
              details: err.original.detail
            });
            break;
          case '23503': // Foreign key constraint violation
            error = handleSequelizeForeignKeyError(err);
            break;
          default:
            // Log the unknown database error for debugging
            logger.error(`Unhandled database error: ${err.original.code}`, { 
              error: err.original,
              sql: err.sql
            });
        }
      }
    }

    // Send appropriate error response
    return sendErrorProd(error, res);
  }
};
