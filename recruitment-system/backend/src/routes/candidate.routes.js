const express = require('express');
const router = express.Router();
const candidateController = require('../controllers/candidate.controller');
const candidateAuthMiddleware = require('../middleware/candidateAuth');

// Public candidate authentication routes
router.post('/auth/candidate/register', candidateController.register);
router.post('/auth/candidate/login', candidateController.login);

// Protected candidate routes
router.get('/candidates/me', candidateAuthMiddleware, candidateController.me);
router.put('/candidates/me', candidateAuthMiddleware, candidateController.updateProfile);
router.get('/candidates/applications', candidateAuthMiddleware, candidateController.getApplications);

module.exports = router;
