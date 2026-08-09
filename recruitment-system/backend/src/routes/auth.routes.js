const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth');
const { validateHRRegister } = require('../middleware/validate');

// Route for HR Registration
router.post('/register', validateHRRegister, authController.register);

// Route for HR Login
router.post('/login', authController.login);

// Route to get logged-in HR context details
router.get('/me', authMiddleware, authController.me);

module.exports = router;
