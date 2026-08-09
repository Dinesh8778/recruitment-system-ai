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
 * GET /api/hr/stats
 * Retrieves stats for the logged-in HR member. Protected route.
 */
router.get('/stats', authMiddleware, async (req, res, next) => {
  try {
    const hrId = req.hr.id;

    // 1. count of ACTIVE jobs for this HR
    const totalActiveJobs = await prisma.job.count({
      where: {
        hrId,
        status: 'ACTIVE',
      },
    });

    // 2. total applicants across all HR's jobs
    const totalApplicants = await prisma.applicant.count({
      where: {
        job: {
          hrId,
        },
      },
    });

    // 3. count of SHORTLISTED applicants across all HR's jobs
    const shortlisted = await prisma.applicant.count({
      where: {
        status: 'SHORTLISTED',
        job: {
          hrId,
        },
      },
    });

    // 4. average aiScore (exclude null scores)
    const avgScoreResult = await prisma.applicant.aggregate({
      where: {
        job: {
          hrId,
        },
        aiScore: {
          not: null,
        },
      },
      _avg: {
        aiScore: true,
      },
    });
    const avgScore = avgScoreResult._avg.aiScore
      ? Math.round(avgScoreResult._avg.aiScore)
      : 0;

    // 5. applicantsByStatus
    const statuses = ['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'REJECTED', 'HIRED'];
    const applicantsByStatus = {};
    for (const status of statuses) {
      applicantsByStatus[status] = await prisma.applicant.count({
        where: {
          status,
          job: {
            hrId,
          },
        },
      });
    }

    // 6. applicantsPerJob
    const jobs = await prisma.job.findMany({
      where: {
        hrId,
      },
      select: {
        title: true,
        _count: {
          select: {
            applicants: true,
          },
        },
      },
    });
    const applicantsPerJob = jobs.map((j) => ({
      jobTitle: j.title,
      count: j._count.applicants,
    }));

    // 7. Recent applicants (last 10)
    const recentApplicants = await prisma.applicant.findMany({
      where: {
        job: {
          hrId,
        },
      },
      include: {
        job: {
          select: {
            title: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    });

    return res.status(200).json({
      success: true,
      data: {
        totalActiveJobs,
        totalApplicants,
        shortlisted,
        avgScore,
        applicantsByStatus,
        applicantsPerJob,
        recentApplicants: recentApplicants.map((a) => ({
          id: a.id,
          name: a.name,
          email: a.email,
          jobTitle: a.job.title,
          aiScore: a.aiScore,
          status: a.status,
          createdAt: a.createdAt,
        })),
      },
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
