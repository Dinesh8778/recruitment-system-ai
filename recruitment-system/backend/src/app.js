const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const config = require('./config/env');
const { globalLimiter, applyLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

// Retrieve modular route files
const authRoutes = require('./routes/auth.routes');
const jobsRoutes = require('./routes/jobs.routes');
const applicantsRoutes = require('./routes/applicants.routes');
const hrRoutes = require('./routes/hr.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const candidateRoutes = require('./routes/candidate.routes');

const app = express();

// Apply security headers
app.use(helmet());

// Configure CORS to only allow requests from FRONTEND_URL
const corsOptions = {
  origin: (origin, callback) => {
    // Allow check-ins from any origin in local development
    if (config.nodeEnv === 'development') {
      return callback(null, true);
    }
    if (!origin) {
      return callback(null, true);
    }
    if (origin === config.frontendUrl) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Set request weight limits
app.use(express.json({ limit: '10mb' }));

// Apply global rate limiting rules (100 req per 15 mins)
app.use(globalLimiter);

// Mount modular routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api', applicantsRoutes);
app.use('/api', analyticsRoutes);
app.use('/api', candidateRoutes);

// Base application status endpoint
app.get('/health', (req, res) => {
  return res.status(200).json({
    success: true,
    status: 'ACTIVE',
    info: 'AI recruitment platform core engine online.',
  });
});

// Catch undefined handler paths
app.use((req, res, next) => {
  const err = new Error(`Resource '${req.originalUrl}' not found.`);
  err.status = 404;
  err.code = 'NOT_FOUND';
  next(err);
});

// Mount global error serializer at the bottom
app.use(errorHandler);

module.exports = app;
