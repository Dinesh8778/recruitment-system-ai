const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * Generates a JSON Web Token (JWT) payload with an expression limit of 7 days.
 * @param {object} payload - Developer-defined object payload (e.g. auth user metadata)
 * @returns {string} Signed JWT token string
 */
const generateToken = (payload) => {
  return jwt.sign(payload, config.jwtSecret, { expiresIn: '7d' });
};

/**
 * Verifies a JWT token using the validated application-level JWT_SECRET.
 * @param {string} token - Bearer auth token string
 * @returns {object} Decoded token payload
 */
const verifyToken = (token) => {
  return jwt.verify(token, config.jwtSecret);
};

module.exports = {
  generateToken,
  verifyToken,
};
