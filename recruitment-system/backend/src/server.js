const app = require('./app');
const config = require('./config/env');
const logger = require('./utils/logger');
const resumeProcessor = require('./queues/resumeProcessor');

const PORT = config.port;

// Start the queue worker to process resume analysis jobs
resumeProcessor.startProcessor();

const server = app.listen(PORT, () => {
  logger.info(`AI Recruitment System backend active. Listening on port ${PORT} [Mode: ${config.nodeEnv}]`);
});

// Handle unhandled Promise rejections and log them using Winston before graceful termination
process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED PROMISE REJECTION: Terminating server output.', err);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught runtime exceptions
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT RUNTIME EXCEPTION: Shutting down process.', err);
  server.close(() => {
    process.exit(1);
  });
});
