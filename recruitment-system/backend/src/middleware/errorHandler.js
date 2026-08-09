const logger = require('../utils/logger');
const config = require('../config/env');

/**
 * Global Express error handling middleware.
 * Intercepts error events, registers logs via winston logger, and formats clean JSON responses.
 * Hides stack traces in production mode.
 */
const errorHandler = (err, req, res, next) => {
  // Capture details and log to file/console
  logger.error(`${req.method} ${req.originalUrl} - System Error: ${err.message}`, {
    message: err.message,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method,
  });

  const statusCode = err.status || err.statusCode || 500;
  const errorCode = err.code || 'INTERNAL_SERVER_ERROR';

  // Prevent information leakage in production for generic 500 crashes
  const message = (statusCode === 500 && config.nodeEnv === 'production')
    ? 'An unexpected system error occurred'
    : err.message;

  const responsePayload = {
    success: false,
    error: message,
    code: errorCode,
  };

  if (config.nodeEnv !== 'production') {
    responsePayload.stack = err.stack;
  }

  res.status(statusCode).json(responsePayload);
};

module.exports = errorHandler;
