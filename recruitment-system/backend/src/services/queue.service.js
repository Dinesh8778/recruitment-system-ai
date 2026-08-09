const resumeQueue = require('../queues/resumeQueue');
const logger = require('../utils/logger');

/**
 * Pushes a new resume-analysis job to the Bull queue.
 * @param {string} applicantId - Candidate identification identifier
 * @returns {Promise<string|number>} Job identifier of the queued task
 */
const addResumeAnalysisJob = async (applicantId) => {
  const job = await resumeQueue.add({ applicantId });
  logger.info(`Enqueued applicant '${applicantId}' into resume-analysis stream. Job ID: ${job.id}`);
  return job.id;
};

module.exports = {
  addResumeAnalysisJob,
};
