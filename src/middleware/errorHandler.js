const multer = require('multer');

/**
 * Global error handler middleware
 * Logs errors with timestamp and returns structured JSON response
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const timestamp = new Date().toISOString();

  // Log error details
  console.error(`[${timestamp}] Error ${statusCode}: ${message}`);
  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  // Handle Multer errors
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      error: `Upload Error: ${err.message}`,
      code: 400,
      field: err.field
    });
  }

  // Standardized error response
  const response = {
    success: false,
    error: message,
    code: err.code || (statusCode === 404 ? 'NOT_FOUND' : statusCode === 401 ? 'AUTH_UNAUTHORIZED' : 'INTERNAL_SERVER_ERROR')
  };

  // Only include stack trace if not in production
  if (process.env.NODE_ENV !== 'production') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
