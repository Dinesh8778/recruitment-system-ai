const rateLimit = require('express-rate-limit');

/**
 * Global rate limiter: Limits each IP address to 100 requests per 15-minute window.
 */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests from this IP. Please wait 15 minutes before retry.',
    code: 'TOO_MANY_REQUESTS',
  },
});

/**
 * Application rate limiter: Limits each IP address targeting candidacy application routes
 * to 5 requests per hour.
 */
const applyLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many job applications submitted. Please wait 1 hour before retry.',
    code: 'APPLICANT_RATE_LIMIT_EXCEEDED',
  },
});

module.exports = {
  globalLimiter,
  applyLimiter,
};
