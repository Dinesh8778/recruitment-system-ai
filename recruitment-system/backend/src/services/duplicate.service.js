const prisma = require('../config/db');

/**
 * Checks if an applicant email already exists for a specific job recruitment.
 * @param {string} email - Applicant email address
 * @param {string} jobId - Job reference uuid
 * @returns {Promise<{isDuplicate: boolean, existingApplication: object|null}>}
 */
const detectDuplicate = async (email, jobId) => {
  const existingApplication = await prisma.applicant.findFirst({
    where: {
      email: email.toLowerCase().trim(),
      jobId,
    },
  });

  return {
    isDuplicate: !!existingApplication,
    existingApplication,
  };
};

module.exports = {
  detectDuplicate,
};
