const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const { generateToken } = require('../utils/jwt');

class CandidateController {
  /**
   * POST /api/auth/candidate/register
   * Registers a new candidate account.
   */
  async register(req, res, next) {
    try {
      const { name, email, password } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Please provide name, email, and password.',
          code: 'BAD_REQUEST',
        });
      }

      // Check if email already registered as candidate
      const existingCandidate = await prisma.candidate.findUnique({
        where: { email: email.toLowerCase().trim() },
      });

      if (existingCandidate) {
        return res.status(400).json({
          success: false,
          error: 'An account with this email address already exists.',
          code: 'EMAIL_ALREADY_EXISTS',
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      const candidate = await prisma.candidate.create({
        data: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          password: hashedPassword,
        },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      });

      // Write Audit Log
      await prisma.auditLog.create({
        data: {
          action: 'REGISTER_CANDIDATE',
          newValue: `Candidate ${candidate.email} registered.`,
          candidateId: candidate.id,
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Candidate account registered successfully.',
        data: candidate,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/candidate/login
   * Authenticates candidate and returns token.
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Please provide both email and password.',
          code: 'BAD_REQUEST',
        });
      }

      const candidate = await prisma.candidate.findUnique({
        where: { email: email.toLowerCase().trim() },
      });

      if (!candidate) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials.',
          code: 'UNAUTHORIZED',
        });
      }

      const isPasswordValid = await bcrypt.compare(password, candidate.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials.',
          code: 'UNAUTHORIZED',
        });
      }

      // Generate token
      const token = generateToken({
        id: candidate.id,
        email: candidate.email,
        role: 'CANDIDATE',
      });

      // Write Audit Log
      await prisma.auditLog.create({
        data: {
          action: 'LOGIN_CANDIDATE',
          candidateId: candidate.id,
        },
      });

      return res.status(200).json({
        success: true,
        message: 'Candidate authenticated successfully.',
        token,
        data: {
          id: candidate.id,
          name: candidate.name,
          email: candidate.email,
          createdAt: candidate.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/candidates/me
   * Fetches logged-in candidate profile.
   */
  async me(req, res, next) {
    try {
      return res.status(200).json({
        success: true,
        data: req.candidate,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/candidates/me
   * Updates candidate profile information.
   */
  async updateProfile(req, res, next) {
    try {
      const { name, password, skills } = req.body;
      const updateData = {};

      if (name && name.trim()) {
        updateData.name = name.trim();
      }

      if (skills && Array.isArray(skills)) {
        updateData.skills = skills;
      }

      if (password && password.trim()) {
        updateData.password = await bcrypt.hash(password.trim(), 12);
      }

      const updated = await prisma.candidate.update({
        where: { id: req.candidate.id },
        data: updateData,
        select: {
          id: true,
          name: true,
          email: true,
          skills: true,
          resumeFile: true,
          createdAt: true,
        },
      });

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully.',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/candidates/applications
   * Fetches all job applications submitted by candidate.
   */
  async getApplications(req, res, next) {
    try {
      const applications = await prisma.applicant.findMany({
        where: { candidateId: req.candidate.id },
        include: {
          job: {
            select: {
              title: true,
              location: true,
              minExperience: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return res.status(200).json({
        success: true,
        data: applications,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CandidateController();
