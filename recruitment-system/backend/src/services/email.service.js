const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const config = require('../config/env');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    this.emailFrom = config.emailFrom;
    this.companyName = config.companyName;
    this.frontendUrl = config.frontendUrl;

    const useSMTP = config.emailUser && config.emailPass;

    if (useSMTP) {
      this.transporter = nodemailer.createTransport({
        pool: true,
        maxConnections: 5,
        host: config.emailHost,
        port: config.emailPort,
        secure: config.emailPort === 465, // True for port 465, false for port 587
        auth: {
          user: config.emailUser,
          pass: config.emailPass,
        },
      });
      logger.info(`EmailService: Nodemailer SMTP Transporter initialized successfully targeting ${config.emailHost}`);
    } else {
      logger.warn('EmailService: SMTP credentials are not configured. Falling back to log-only mock transporter.');
      this.transporter = {
        sendMail: async (mailOptions) => {
          logger.info(`[MOCK EMAIL SENT]
  From: ${mailOptions.from}
  To: ${mailOptions.to}
  Subject: ${mailOptions.subject}
  Content Preview: ${mailOptions.html ? mailOptions.html.slice(0, 300) + '...' : ''}
          `);
          return { messageId: `mock-id-${Date.now()}` };
        },
      };
    }
  }

  // Load template strings and perform basic variables replacement
  _loadTemplate(templateName, replacements) {
    try {
      const templatePath = path.join(__dirname, '../templates', `${templateName}.html`);
      let html = fs.readFileSync(templatePath, 'utf8');
      
      for (const [key, value] of Object.entries(replacements)) {
        html = html.replace(new RegExp(`{{${key}}}`, 'g'), value);
      }
      return html;
    } catch (err) {
      logger.error(`EmailService: Failed to load or compile email template '${templateName}':`, err);
      // Fallback text if template loading fails completely
      return replacements.bodyText || '';
    }
  }

  // sendAcknowledgment(candidateName, candidateEmail, jobTitle, applicantId)
  async sendAcknowledgment(candidateName, candidateEmail, jobTitle, applicantId) {
    try {
      const trackingLink = `${this.frontendUrl}/track/${applicantId}`;
      const html = this._loadTemplate('acknowledgment', {
        candidateName,
        jobTitle,
        trackingLink,
        bodyText: `Dear ${candidateName}, we received your application for ${jobTitle}. Track status at ${trackingLink}`
      });

      const mailOptions = {
        from: this.emailFrom,
        to: candidateEmail,
        subject: `Application Received — ${jobTitle}`,
        html,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`EmailService: Acknowledgment email successfully sent to ${candidateEmail}`);
      return { sent: true };
    } catch (error) {
      logger.error(`EmailService: Failed to send acknowledgment email to ${candidateEmail}:`, error);
      return { sent: false };
    }
  }

  // sendShortlistNotification(candidateName, candidateEmail, jobTitle, companyName)
  async sendShortlistNotification(candidateName, candidateEmail, jobTitle, companyName) {
    try {
      const targetCompany = companyName || this.companyName;
      const html = this._loadTemplate('shortlist', {
        candidateName,
        jobTitle,
        companyName: targetCompany,
        bodyText: `Dear ${candidateName}, you have been shortlisted for ${jobTitle} at ${targetCompany}.`
      });

      const mailOptions = {
        from: this.emailFrom,
        to: candidateEmail,
        subject: `Great News! You're Shortlisted — ${jobTitle}`,
        html,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`EmailService: Shortlist notification successfully sent to ${candidateEmail}`);
      return { sent: true };
    } catch (error) {
      logger.error(`EmailService: Failed to send shortlist notification to ${candidateEmail}:`, error);
      return { sent: false };
    }
  }

  // sendRejectionEmail(candidateName, candidateEmail, jobTitle)
  async sendRejectionEmail(candidateName, candidateEmail, jobTitle) {
    try {
      const html = this._loadTemplate('rejection', {
        candidateName,
        jobTitle,
        bodyText: `Dear ${candidateName}, thank you for applying for ${jobTitle}. We have chosen to move forward with other candidates.`
      });

      const mailOptions = {
        from: this.emailFrom,
        to: candidateEmail,
        subject: `Application Update — ${jobTitle}`,
        html,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`EmailService: Rejection notification successfully sent to ${candidateEmail}`);
      return { sent: true };
    } catch (error) {
      logger.error(`EmailService: Failed to send rejection email to ${candidateEmail}:`, error);
      return { sent: false };
    }
  }
}

module.exports = new EmailService();
