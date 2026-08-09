const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const prisma = require('../config/db');

/**
 * GET /api/hr
 * Retrieves list of HR members inside the database. Protected route.
 */
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const hrList = await prisma.hR.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      data: hrList,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/hr/:id
 * Retrieves detail information about a specific HR member. Protected route.
 */
router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;

    const hrMember = await prisma.hR.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        jobs: true,
      },
    });

    if (!hrMember) {
      return res.status(404).json({
        success: false,
        error: 'HR member not found.',
        code: 'NOT_FOUND',
      });
    }

    return res.status(200).json({
      success: true,
      data: hrMember,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
