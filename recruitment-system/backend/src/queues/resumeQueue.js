const Queue = require('bull');
const config = require('../config/env');

/**
 * Bull queue connection instance watching 'resume-analysis' stream.
 * Points to the system REDIS_URL configurations and enforces exponential retries backoffs.
 */
const resumeQueue = new Queue('resume-analysis', config.redisUrl, {
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000, // 5s, 10s, 20s
    },
    removeOnComplete: 100, // keep latest 100 logs
    removeOnFail: 50, // keep latest 50 logs
  },
});

module.exports = resumeQueue;
