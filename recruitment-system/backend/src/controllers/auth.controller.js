const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const { generateToken } = require('../utils/jwt');

/**
 * Controller handling authentication processes.
 */
class AuthController {
  /**
   * Registers a new HR representative account path.
   * Hashes the passkey with bcryptjs over 12 salt rounds.
   */
  async register(req, res, next) {
    try {
      const { name, email, password, role } = req.body;

      // Ensure the email is not already taken
      const existingHR = await prisma.hR.findUnique({
        where: { email: email.toLowerCase() },
      });

      if (existingHR) {
        return res.status(400).json({
          success: false,
          error: 'An account with this email address already exists.',
          code: 'EMAIL_ALREADY_EXISTS',
        });
      }

      // Hash the password with 12 salt rounds as requested
      const hashedPassword = await bcrypt.hash(password, 12);

      // Map roles (default to HR unless admin is specifically requested and valid)
      const userRole = role === 'ADMIN' ? 'ADMIN' : 'HR';

      const newHR = await prisma.hR.create({
        data: {
          name,
          email: email.toLowerCase(),
          password: hashedPassword,
          role: userRole,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
      });

      // Write an audit log entry for this action
      await prisma.auditLog.create({
        data: {
          action: 'REGISTER_HR',
          newValue: `HR user ${newHR.email} registered.`,
          hrId: newHR.id,
        },
      });

      return res.status(201).json({
        success: true,
        message: 'HR account registered successfully.',
        data: newHR,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * authenticates HR user credentials and returns JWT bearer token when matched.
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

      const hr = await prisma.hR.findUnique({
        where: { email: email.toLowerCase() },
      });

      if (!hr) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials.',
          code: 'UNAUTHORIZED',
        });
      }

      // Verify the password code is correct
      const isPasswordValid = await bcrypt.compare(password, hr.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials.',
          code: 'UNAUTHORIZED',
        });
      }

      // Create JWT token containing user details with 7 days lifetime
      const token = generateToken({
        id: hr.id,
        email: hr.email,
        role: hr.role,
      });

      // Write security audit log entry
      await prisma.auditLog.create({
        data: {
          action: 'LOGIN_HR',
          hrId: hr.id,
        },
      });

      return res.status(200).json({
        success: true,
        message: 'Authenticated successfully.',
        token,
        data: {
          id: hr.id,
          name: hr.name,
          email: hr.email,
          role: hr.role,
          createdAt: hr.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Retrieves profile data of the currently logged-in HR. Handled via req.hr in auth token parser.
   */
  async me(req, res, next) {
    try {
      return res.status(200).json({
        success: true,
        data: req.hr,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
