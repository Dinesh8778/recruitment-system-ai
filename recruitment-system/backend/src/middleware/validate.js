const { body, validationResult } = require('express-validator');

/**
 * Common helper middleware that evaluates validation results.
 * If validation violations exist, intercepts request processing and returns a formatted 400 response.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: errors.array().map((err) => ({
        field: err.path || err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

/**
 * Validation chain for Job creation/updates.
 * Enforces fields needed to satisfy Database Job schema models.
 */
const validateJob = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Job title is required'),

  body('description')
    .trim()
    .isLength({ min: 50 })
    .withMessage('Job description must be at least 50 characters long'),

  body('requiredSkills')
    .isArray({ min: 1 })
    .withMessage('requiredSkills must be an array containing at least 1 skill')
    .custom((skills) => {
      if (!skills.every((skill) => typeof skill === 'string' && skill.trim().length > 0)) {
        throw new Error('Each skill in the requiredSkills array must be a non-empty string');
      }
      return true;
    }),

  body('minExperience')
    .isInt({ min: 0 })
    .withMessage('Minimum experience must be a non-negative integer'),

  body('location')
    .trim()
    .notEmpty()
    .withMessage('Job location is required'),

  handleValidationErrors,
];

/**
 * Validation chain for HR Register operations.
 */
const validateHRRegister = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Must provide a valid email format')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),

  handleValidationErrors,
];

/**
 * Validation chain for Applicant Status updates.
 */
const validateStatus = [
  body('status')
    .trim()
    .isIn(['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'REJECTED', 'HIRED'])
    .withMessage('Status must be one of: APPLIED, UNDER_REVIEW, SHORTLISTED, REJECTED, HIRED'),

  handleValidationErrors,
];

module.exports = {
  validateJob,
  validateHRRegister,
  validateStatus,
};
