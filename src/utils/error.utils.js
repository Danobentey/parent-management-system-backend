/**
 * AppError Class
 * Custom error class for application errors
 * @extends Error
 */
class AppError extends Error {
  /**
   * Create a new AppError
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   * @param {object} options - Additional error options
   */
  constructor(message, statusCode, options = {}) {
    super(message);
    this.statusCode = statusCode || 500;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    this.code = options.code || null;
    this.details = options.details || null;
    this.field = options.field || null;
    this.timestamp = new Date().toISOString();

    // Add additional properties from options
    if (options) {
      Object.keys(options).forEach(key => {
        if (!this[key]) {
          this[key] = options[key];
        }
      });
    }

    Error.captureStackTrace(this, this.constructor);
  }
  
  /**
   * Creates a formatted JSON representation of the error
   * @returns {Object} JSON representation of the error
   */
  toJSON() {
    return {
      status: this.status,
      statusCode: this.statusCode,
      message: this.message,
      code: this.code,
      details: this.details,
      field: this.field,
      timestamp: this.timestamp,
      ...(this.details && { details: this.details })
    };
  }
}

/**
 * Catch Async Function
 * Wrapper for async route handlers to catch errors
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Express middleware function
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = {
  AppError,
  catchAsync
};
