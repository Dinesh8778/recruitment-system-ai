const express = require('express');
const router = express.Router();
const jobsController = require('../controllers/jobs.controller');
const authMiddleware = require('../middleware/auth');
const { validateJob } = require('../middleware/validate');

// All job administration routes are protected by JWT check
router.use(authMiddleware);

// POST /api/jobs -> Post a new position (requires validation)
router.post('/', validateJob, jobsController.createJob);

// GET /api/jobs -> Retrieve list of job posts belonging to HR
router.get('/', jobsController.getJobs);

// GET /api/jobs/:id -> Retrieve detailed job posting profile with candidates
router.get('/:id', jobsController.getJob);

// PATCH /api/jobs/:id/status -> Transition job visibility states (ACTIVE, DRAFT, CLOSED)
router.patch('/:id/status', jobsController.updateJobStatus);

module.exports = router;
