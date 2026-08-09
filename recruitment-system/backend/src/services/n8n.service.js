const axios = require('axios');
const config = require('../config/env');
const logger = require('../utils/logger');

class N8NService {
  constructor() {
    this.webhookUrl = config.n8nWebhookUrl;
    this.apiUrl = config.n8nApiUrl;
    this.apiKey = config.n8nApiKey;
  }

  // Trigger n8n workflow when application is submitted
  async triggerApplicationWorkflow(applicantData) {
    try {
      if (!this.webhookUrl) {
        logger.warn('N8N webhook URL not configured. Skipping trigger.');
        return { success: false, error: 'Not configured' };
      }

      const payload = {
        event: 'APPLICATION_SUBMITTED',
        applicantId: applicantData.id,
        name: applicantData.name,
        email: applicantData.email,
        jobId: applicantData.jobId,
        timestamp: new Date().toISOString()
      };

      await axios.post(this.webhookUrl, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000
      });

      logger.info(`N8N workflow triggered for applicant ${applicantData.id}`);
      return { success: true };

    } catch (error) {
      logger.error(`N8N webhook error: ${error.message}`);
      // Don't throw — n8n failure should not crash the main flow
      return { success: false, error: error.message };
    }
  }

  // Trigger when applicant status changes
  async triggerStatusChangeWorkflow(applicantId, oldStatus, newStatus, hrId, candidateData = {}) {
    try {
      if (!this.webhookUrl) {
        logger.warn('N8N webhook URL not configured. Skipping trigger.');
        return { success: false, error: 'Not configured' };
      }

      const payload = {
        event: 'STATUS_CHANGED',
        applicantId,
        oldStatus,
        newStatus,
        hrId,
        // Candidate context so N8N can address emails without an extra API call
        candidateName: candidateData.name || '',
        candidateEmail: candidateData.email || '',
        jobTitle: candidateData.jobTitle || '',
        timestamp: new Date().toISOString()
      };

      await axios.post(this.webhookUrl, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000
      });

      logger.info(`N8N status change workflow triggered for applicant ${applicantId}`);
      return { success: true };

    } catch (error) {
      logger.error(`N8N status change workflow error: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  // Trigger when AI analysis completes
  async triggerAICompleteWorkflow(applicantId, analysis) {
    try {
      if (!this.webhookUrl) {
        logger.warn('N8N webhook URL not configured. Skipping trigger.');
        return { success: false, error: 'Not configured' };
      }

      const payload = {
        event: 'AI_ANALYSIS_COMPLETE',
        applicantId,
        score: analysis.score,
        recommendation: analysis.recommendation,
        timestamp: new Date().toISOString()
      };

      await axios.post(this.webhookUrl, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000
      });

      logger.info(`N8N AI complete workflow triggered for applicant ${applicantId}`);
      return { success: true };

    } catch (error) {
      logger.error(`N8N AI complete workflow error: ${error.message}`);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new N8NService();
