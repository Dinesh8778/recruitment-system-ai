const resumeQueue = require('./resumeQueue');
const prisma = require('../config/db');
const aiService = require('../services/ai.service');
const n8nService = require('../services/n8n.service');
const logger = require('../utils/logger');

/**
 * Initializes and binds processor runtime hooks for Bull queue.
 * Processes 3 jobs concurrently.
 */
const startProcessor = () => {
  resumeQueue.process(3, async (job) => {
    const { applicantId } = job.data;
    logger.info(`Processing Bull Job ID: ${job.id} for Applicant: ${applicantId}`);

    // Step 1: Fetch applicant database context with job details
    const applicant = await prisma.applicant.findUnique({
      where: { id: applicantId },
      include: {
        job: true,
      },
    });

    // Step 2: Validate target applicant database record is present
    if (!applicant) {
      logger.warn(`Job ${job.id} aborted. Applicant record '${applicantId}' not found.`);
      return;
    }

    // Step 3: Skip already processed candidates (idempotency check)
    if (applicant.questionsGenerated) {
      logger.info(`Applicant ${applicantId} already processed. Skipping analysis.`);
      return;
    }

    // Step 4: Execute resume analysis via Groq Cloud completions
    logger.debug(`Requesting AI analysis output for applicant ${applicantId}...`);
    const analysisResult = await aiService.analyzeResume(
      applicant.job.description,
      applicant.job.requiredSkills,
      applicant.resumeText,
      applicant.job.minExperience
    );

    // Step 5: Save AIAnalysis and update Applicant metadata mapping
    logger.debug(`Writing AIAnalysis table logs for applicant ${applicantId}...`);
    await prisma.$transaction(async (tx) => {
      // Create detailed AI Analysis row
      await tx.aIAnalysis.create({
        data: {
          applicantId: applicant.id,
          score: analysisResult.score,
          matchedSkills: analysisResult.matchedSkills,
          missingSkills: analysisResult.missingSkills,
          recommendation: analysisResult.recommendation,
          summary: analysisResult.summary,
          rawResponse: JSON.stringify(analysisResult),
          experienceYears: typeof analysisResult.experienceYears === 'number'
            ? analysisResult.experienceYears
            : null,
        },
      });

      // Update Applicant matching fields
      await tx.applicant.update({
        where: { id: applicant.id },
        data: {
          aiScore: analysisResult.score,
          matchedSkills: analysisResult.matchedSkills,
          missingSkills: analysisResult.missingSkills,
          aiRecommendation: analysisResult.recommendation,
          aiSummary: analysisResult.summary,
        },
      });
    });

    // Step 6: Generate tailored interview questionnaire
    logger.debug(`Requesting AI tailored questions payload for candidate ${applicantId}...`);
    const questionsResult = await aiService.generateInterviewQuestions(
      applicant.job.description,
      applicant.job.requiredSkills,
      applicant.resumeText,
      analysisResult
    );

    // Step 7: Output questions array format configuration mappings
    const questionRecords = questionsResult.questions.map((q) => ({
      category: q.category,
      question: q.question,
      intent: q.intent,
      applicantId: applicant.id,
    }));

    logger.debug(`Saving ${questionRecords.length} interview questions to InterviewQuestion table...`);
    await prisma.$transaction(async (tx) => {
      await tx.interviewQuestion.createMany({
        data: questionRecords,
      });

      // Step 8: Complete processing flag
      await tx.applicant.update({
        where: { id: applicant.id },
        data: {
          questionsGenerated: true,
        },
      });
    });

    // Step 9: Log success metrics
    logger.info(`AI parsing successfully finalized for Applicant: ${applicantId} [Score: ${analysisResult.score}]`);

    // Trigger N8N AI analysis completion webhook (don't await)
    n8nService.triggerAICompleteWorkflow(applicant.id, {
      score: analysisResult.score,
      recommendation: analysisResult.recommendation,
    }).catch((err) => {
      logger.error(`Error triggering N8N AI Complete for applicant ${applicant.id}:`, err);
    });
  });

  // Handle errors that exhaust retry configurations
  resumeQueue.on('failed', async (job, err) => {
    if (job.attemptsMade >= job.opts.attempts) {
      const { applicantId } = job.data;
      logger.error(`Bull job permanent failure recorded for Candidate applicant ${applicantId}. Total retries: ${job.opts.attempts}`, err);

      try {
        await prisma.applicant.update({
          where: { id: applicantId },
          data: {
            aiSummary: 'AI processing failed. Manual review required.',
          },
        });
      } catch (dbErr) {
        logger.error(`Failed to update candidate record '${applicantId}' following job exhaustion:`, dbErr);
      }
    }
  });

  logger.info('Bull Queue Processor initialized and watching redis.');
};

module.exports = {
  startProcessor,
};
