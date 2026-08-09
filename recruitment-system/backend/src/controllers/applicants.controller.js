const crypto = require('crypto');
const generateObjectId = () => crypto.randomBytes(12).toString('hex');
const prisma = require('../config/db');
const { extractText, cleanText } = require('../services/resumeParser.service');
const { saveResume } = require('../services/storage.service');
const { detectDuplicate } = require('../services/duplicate.service');
const queueService = require('../services/queue.service');
const n8nService = require('../services/n8n.service');
const logger = require('../utils/logger');

/**
 * Controller handling applicant submission logic and recruiter actions.
 */
class ApplicantsController {
  /**
   * Public endpoint to submit a job application.
   * Handles check validations, duplicate tracking, file uploads, text parser pipeline, and db inserts.
   */
  async apply(req, res, next) {
    try {
      const { jobId } = req.params;
      const { name, email } = req.body;

      // Step 1: Validate job exists and is ACTIVE
      const job = await prisma.job.findUnique({
        where: { id: jobId },
      });

      if (!job) {
        return res.status(404).json({
          success: false,
          error: 'Job not found',
          code: 'NOT_FOUND',
        });
      }

      if (job.status !== 'ACTIVE') {
        return res.status(400).json({
          success: false,
          error: 'This job is no longer accepting applications',
          code: 'JOB_NOT_ACTIVE',
        });
      }

      // Step 2: Validate applicant input formats
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!name || !name.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Name is required',
          code: 'BAD_REQUEST',
        });
      }
      if (!email || !emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          error: 'A valid email address is required',
          code: 'BAD_REQUEST',
        });
      }

      // Step 3: Check file was uploaded
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No resume file uploaded. Please upload a resume.',
          code: 'MISSING_FILE',
        });
      }

      // Step 4: Check for duplicate candidacy
      const { isDuplicate } = await detectDuplicate(email, jobId);
      if (isDuplicate) {
        return res.status(409).json({
          success: false,
          error: 'You have already applied for this position',
          code: 'DUPLICATE_APPLICATION',
        });
      }

      // Step 5: Read and parse resume file
      let rawText = '';
      try {
        rawText = await extractText(req.file.buffer, req.file.mimetype);
      } catch (err) {
        return res.status(422).json({
          success: false,
          error: 'Could not read resume. Please upload a different file.',
          code: 'TEXT_EXTRACTION_FAILED',
        });
      }

      // Step 6: Sanitize the parsed output
      const cleanedText = cleanText(rawText);

      // Check if candidate is authenticated via optional authorization header
      let candidateId = null;
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        try {
          const { verifyToken } = require('../utils/jwt');
          const decoded = verifyToken(token);
          if (decoded && decoded.role === 'CANDIDATE') {
            candidateId = decoded.id;
          }
        } catch (err) {
          // Token invalid, expired, or non-candidate context
        }
      }

      // Pre-generate ObjectId for matching local storage path and database ID
      const applicantId = generateObjectId();

      // Step 7: Write file to disk storage
      const relativeFilePath = await saveResume(req.file.buffer, req.file.originalname, applicantId);

      // Step 8: Save candidate record to database
      const applicant = await prisma.applicant.create({
        data: {
          id: applicantId,
          name: name.trim(),
          email: email.toLowerCase().trim(),
          resumeFile: relativeFilePath,
          resumeText: cleanedText,
          jobId,
          candidateId: candidateId || undefined,
          status: 'APPLIED',
        },
      });

      // Write applicant submission audit log
      await prisma.auditLog.create({
        data: {
          action: 'APPLICANT_APPLIED',
          applicantId: applicant.id,
          candidateId: candidateId || undefined,
          newValue: `Applicant ${name} applied for job ${jobId}.`,
        },
      });

      // If candidate is logged in, sync their profile default resume fields
      if (candidateId) {
        await prisma.candidate.update({
          where: { id: candidateId },
          data: {
            resumeFile: relativeFilePath,
            resumeText: cleanedText,
          },
        }).catch((err) => {
          logger.error(`Error syncing resume to candidate profile: ${err.message}`);
        });
      }

      // Step 9: Immediate response (fire and forget the Bull job)
      queueService.addResumeAnalysisJob(applicant.id).catch((err) => {
        logger.error(`Error starting candidate AI pipeline for applicant ${applicant.id}:`, err);
      });

      // Fire off n8n workflow (don't await)
      n8nService.triggerApplicationWorkflow({
        id: applicant.id,
        name: applicant.name,
        email: applicant.email,
        jobId: jobId
      }).catch((err) => {
        logger.error(`Error triggering N8N application workflow for applicant ${applicant.id}:`, err);
      });

      return res.status(201).json({
        success: true,
        message: 'Application received. AI is analyzing your resume. Results will be available shortly.',
        applicantId: applicant.id,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Protected endpoint retrieving paginated, filtered candidate lists for a job.
   */
  async getApplicants(req, res, next) {
    try {
      const { jobId } = req.params;
      const { status, minScore, search, page = 1, limit = 20 } = req.query;

      const pageNumber = parseInt(page, 10);
      const limitNumber = parseInt(limit, 10);
      const skip = (pageNumber - 1) * limitNumber;

      // Enforce job exists check
      const job = await prisma.job.findUnique({
        where: { id: jobId },
      });

      if (!job) {
        return res.status(404).json({
          success: false,
          error: 'Job not found',
          code: 'NOT_FOUND',
        });
      }

      const queryConditions = { jobId };

      if (status) {
        queryConditions.status = status;
      }

      if (minScore) {
        queryConditions.aiScore = {
          gte: parseInt(minScore, 10),
        };
      }

      if (search) {
        queryConditions.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ];
      }

      const total = await prisma.applicant.count({
        where: queryConditions,
      });

      const applicants = await prisma.applicant.findMany({
        where: queryConditions,
        select: {
          id: true,
          name: true,
          email: true,
          status: true,
          aiScore: true,
          aiRecommendation: true,
          questionsGenerated: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limitNumber,
      });

      return res.status(200).json({
        success: true,
        page: pageNumber,
        limit: limitNumber,
        total,
        data: applicants,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Protected endpoint fetching detailed profile and related data of a single applicant.
   */
  async getApplicantDetail(req, res, next) {
    try {
      const { id } = req.params;

      const applicant = await prisma.applicant.findUnique({
        where: { id },
        include: {
          job: {
            select: {
              id: true,
              title: true,
              description: true,
            },
          },
          analysis: true,
          notes: {
            include: {
              hr: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
            orderBy: {
              createdAt: 'desc',
            },
          },
          questions: true,
          auditLogs: {
            include: {
              hr: {
                select: {
                  name: true,
                },
              },
            },
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      });

      if (!applicant) {
        return res.status(404).json({
          success: false,
          error: 'Applicant not found',
          code: 'NOT_FOUND',
        });
      }

      return res.status(200).json({
        success: true,
        data: applicant,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Protected endpoint mapping candidate status updates.
   */
  async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const applicant = await prisma.applicant.findUnique({
        where: { id },
        include: { job: { select: { title: true } } },
      });

      if (!applicant) {
        return res.status(404).json({
          success: false,
          error: 'Applicant not found',
          code: 'NOT_FOUND',
        });
      }

      const updatedApplicant = await prisma.applicant.update({
        where: { id },
        data: { status },
      });

      // Audit status transition
      await prisma.auditLog.create({
        data: {
          action: 'STATUS_CHANGE',
          oldValue: applicant.status,
          newValue: status,
          hrId: req.hr.id,
          applicantId: id,
        },
      });

      // Fire status transition in n8n (don't await) — includes full candidate context for email addressing
      n8nService.triggerStatusChangeWorkflow(
        id,
        applicant.status,
        status,
        req.hr.id,
        {
          name: applicant.name,
          email: applicant.email,
          jobTitle: applicant.job?.title || '',
        }
      ).catch((err) => {
        logger.error(`Error triggering N8N status change for applicant ${id}:`, err);
      });

      return res.status(200).json({
        success: true,
        message: `Applicant status updated to ${status}.`,
        data: updatedApplicant,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Protected endpoint logging a verification note for a candidate.
   */
  async addNote(req, res, next) {
    try {
      const { id } = req.params;
      const { content } = req.body;

      if (!content || content.trim().length < 5) {
        return res.status(400).json({
          success: false,
          error: 'Note content must be at least 5 characters long.',
          code: 'BAD_REQUEST',
        });
      }

      const applicant = await prisma.applicant.findUnique({
        where: { id },
      });

      if (!applicant) {
        return res.status(404).json({
          success: false,
          error: 'Applicant not found',
          code: 'NOT_FOUND',
        });
      }

      const savedNote = await prisma.note.create({
        data: {
          content: content.trim(),
          applicantId: id,
          hrId: req.hr.id,
        },
        include: {
          hr: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Note added successfully.',
        data: savedNote,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Public endpoint to track applicant progress details.
   * Returns metadata only.
   */
  async trackApplicant(req, res, next) {
    try {
      const { applicantId } = req.params;

      const applicant = await prisma.applicant.findUnique({
        where: { id: applicantId },
        include: {
          job: {
            select: {
              title: true,
            },
          },
        },
      });

      if (!applicant) {
        return res.status(404).json({
          success: false,
          error: 'Applicant not found',
          code: 'NOT_FOUND',
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          candidateName: applicant.name,
          jobTitle: applicant.job.title,
          status: applicant.status,
          appliedAt: applicant.createdAt,
          questionsGenerated: applicant.questionsGenerated,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/applicants/compare?ids=id1,id2,id3
   * Protected endpoint. Returns side-by-side data for 2–3 candidates.
   */
  async compareApplicants(req, res, next) {
    try {
      const idsParam = req.query.ids || '';
      const ids = idsParam.split(',').map((id) => id.trim()).filter(Boolean);

      if (ids.length < 2 || ids.length > 3) {
        return res.status(400).json({
          success: false,
          error: 'Provide 2 or 3 applicant IDs to compare.',
          code: 'BAD_REQUEST',
        });
      }

      const applicants = await prisma.applicant.findMany({
        where: { id: { in: ids } },
        include: {
          analysis: true,
          job: { select: { title: true } },
        },
      });

      if (applicants.length !== ids.length) {
        return res.status(404).json({
          success: false,
          error: 'One or more applicant IDs not found.',
          code: 'NOT_FOUND',
        });
      }

      // Maintain the order requested
      const ordered = ids.map((id) => applicants.find((a) => a.id === id));

      const data = ordered.map((a) => {
        let confidence = null;
        let experienceYears = a.analysis?.experienceYears ?? null;

        if (a.analysis?.rawResponse) {
          try {
            const raw = JSON.parse(a.analysis.rawResponse);
            confidence = raw.confidence ?? null;
            if (experienceYears === null) experienceYears = raw.experienceYears ?? null;
          } catch (_) {}
        }

        return {
          id: a.id,
          name: a.name,
          email: a.email,
          jobTitle: a.job?.title || '',
          aiScore: a.aiScore,
          confidence,
          matchedSkills: a.matchedSkills || [],
          missingSkills: a.missingSkills || [],
          recommendation: a.aiRecommendation || null,
          summary: a.aiSummary || null,
          experienceYears,
          status: a.status,
        };
      });

      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ApplicantsController();
