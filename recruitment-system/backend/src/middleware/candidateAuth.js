const { verifyToken } = require('../utils/jwt');
const prisma = require('../config/db');

/**
 * Express middleware to enforce CANDIDATE authorization.
 * Extracts token from Request Headers, validates token authenticity and roles,
 * and sets req.candidate.
 */
const candidateAuthMiddleware = async (req, res, next) => {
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

      if (decoded.role !== 'CANDIDATE') {
        return res.status(403).json({
          success: false,
          error: 'Access forbidden. Candidate privilege required.',
          code: 'FORBIDDEN',
        });
      }

      const candidate = await prisma.candidate.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          name: true,
          email: true,
          resumeFile: true,
          resumeText: true,
          skills: true,
          createdAt: true,
        },
      });

      if (!candidate) {
        return res.status(401).json({
          success: false,
          error: 'Authentication failed. Candidate account not found.',
          code: 'UNAUTHORIZED',
        });
      }

      req.candidate = candidate;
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

module.exports = candidateAuthMiddleware;
