const express = require('express');
const router = express.Router();
const applicantsController = require('../controllers/applicants.controller');
const authMiddleware = require('../middleware/auth');
const { uploadResume } = require('../middleware/upload');
const { validateStatus } = require('../middleware/validate');
const { applyLimiter } = require('../middleware/rateLimiter');

// Public route for candidates applying to an active job
router.post('/apply/:jobId', applyLimiter, uploadResume, applicantsController.apply);

// Public route for candidate to track their application status
router.get('/track/:applicantId', applicantsController.trackApplicant);

// Protected routes to manage candidates (requires HR authorization checks)
router.get('/applicants/compare', authMiddleware, applicantsController.compareApplicants);
router.get('/applicants/detail/:id', authMiddleware, applicantsController.getApplicantDetail);
router.get('/applicants/:jobId', authMiddleware, applicantsController.getApplicants);
router.patch('/applicants/:id/status', authMiddleware, validateStatus, applicantsController.updateStatus);
router.post('/applicants/:id/notes', authMiddleware, applicantsController.addNote);

module.exports = router;
