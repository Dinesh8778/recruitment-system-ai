const { verifyToken } = require('../utils/jwt');
const prisma = require('../config/db');

/**
 * Express middleware to enforce JWT authorization.
 * Extracts token from Request Headers, validates token authenticity, resolves user HR record,
 * and handles expired and invalid states with 401/403 status codes.
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. No token provided.',
        code: 'UNAUTHORIZED',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. Invalid token format.',
        code: 'UNAUTHORIZED',
      });
    }

    try {
      const decoded = verifyToken(token);

      const hr = await prisma.hR.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
      });

      if (!hr) {
        return res.status(401).json({
          success: false,
          error: 'Authentication failed. HR account not found or deactivated.',
          code: 'UNAUTHORIZED',
        });
      }

      req.hr = hr;
      next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(403).json({
          success: false,
          error: 'Access token expired.',
          code: 'TOKEN_EXPIRED',
        });
      }
      return res.status(403).json({
        success: false,
        error: 'Access forbidden. Invalid authorization token.',
        code: 'INVALID_TOKEN',
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = authMiddleware;
