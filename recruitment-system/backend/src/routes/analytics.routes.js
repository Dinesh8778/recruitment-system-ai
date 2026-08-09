const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const authMiddleware = require('../middleware/auth');

// All analytics routes require HR authentication
router.get('/analytics/report', authMiddleware, analyticsController.getReport.bind(analyticsController));
router.get('/analytics/export/:jobId', authMiddleware, analyticsController.exportJobCSV.bind(analyticsController));

module.exports = router;
