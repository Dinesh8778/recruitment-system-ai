const prisma = require('../config/db');

/**
 * Controller handling HR job posting and administration pathways.
 */
class JobsController {
  /**
   * Creates a new job posting record. Requires validated inputs.
   */
  async createJob(req, res, next) {
    try {
      const { title, description, requiredSkills, minExperience, location, status } = req.body;

      const job = await prisma.job.create({
        data: {
          title,
          description,
          requiredSkills,
          minExperience: parseInt(minExperience, 10),
          location,
          status: status || 'ACTIVE',
          hrId: req.hr.id,
        },
      });

      // Log HR action
      await prisma.auditLog.create({
        data: {
          action: 'CREATE_JOB',
          newValue: JSON.stringify({ jobId: job.id, title: job.title }),
          hrId: req.hr.id,
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Job posting created successfully.',
        data: job,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Retrieves all job postings belonging to the logged-in HR member,
   * including the total count of applications for each job.
   */
  async getJobs(req, res, next) {
    try {
      const jobs = await prisma.job.findMany({
        where: {
          hrId: req.hr.id,
        },
        include: {
          _count: {
            select: { applicants: true },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return res.status(200).json({
        success: true,
        data: jobs,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Retrieves detail context about a single job posting, including list of applicants.
   * Restricts response details for candidate objects using basic fields selection.
   */
  async getJob(req, res, next) {
    try {
      const { id } = req.params;

      const job = await prisma.job.findUnique({
        where: { id },
        include: {
          applicants: {
            select: {
              id: true,
              name: true,
              email: true,
              status: true,
              aiScore: true,
              createdAt: true,
            },
          },
          _count: {
            select: { applicants: true },
          },
        },
      });

      if (!job) {
        return res.status(404).json({
          success: false,
          error: 'Job not found',
          code: 'NOT_FOUND',
        });
      }

      return res.status(200).json({
        success: true,
        data: job,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Updates job recruitment visibility state status. Writes status audits records.
   */
  async updateJobStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status || !['ACTIVE', 'CLOSED', 'DRAFT'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid or missing job status. Status must be one of: ACTIVE, CLOSED, DRAFT',
          code: 'BAD_REQUEST',
        });
      }

      const job = await prisma.job.findUnique({
        where: { id },
      });

      if (!job) {
        return res.status(404).json({
          success: false,
          error: 'Job not found',
          code: 'NOT_FOUND',
        });
      }

      const updatedJob = await prisma.job.update({
        where: { id },
        data: { status },
      });

      // Audit status transition
      await prisma.auditLog.create({
        data: {
          action: 'JOB_STATUS_CHANGE',
          oldValue: job.status,
          newValue: status,
          hrId: req.hr.id,
        },
      });

      return res.status(200).json({
        success: true,
        message: `Job status updated to ${status}.`,
        data: updatedJob,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new JobsController();
