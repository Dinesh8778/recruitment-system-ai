const prisma = require('../config/db');
const { createObjectCsvStringifier } = require('csv-writer');
const logger = require('../utils/logger');

class AnalyticsController {
  /**
   * GET /api/analytics/report
   * Full analytics report for the authenticated HR's data.
   */
  async getReport(req, res, next) {
    try {
      const hrId = req.hr.id;

      // Fetch all jobs for this HR with their applicants and analysis
      const jobs = await prisma.job.findMany({
        where: { hrId },
        include: {
          applicants: {
            include: { analysis: true },
          },
        },
      });

      const allApplicants = jobs.flatMap((j) => j.applicants);
      const totalJobs = jobs.length;
      const totalApplicants = allApplicants.length;

      // Score distribution
      const scoreDistribution = { strong: 0, moderate: 0, weak: 0 };
      let scoreSum = 0;
      let scoredCount = 0;
      let confidenceSum = 0;
      let confidenceCount = 0;

      const missingSkillsMap = {};

      allApplicants.forEach((a) => {
        if (a.aiScore !== null && a.aiScore !== undefined) {
          if (a.aiScore >= 80) scoreDistribution.strong++;
          else if (a.aiScore >= 60) scoreDistribution.moderate++;
          else scoreDistribution.weak++;
          scoreSum += a.aiScore;
          scoredCount++;
        }

        // Aggregate missing skills
        (a.missingSkills || []).forEach((skill) => {
          const key = skill.trim().toLowerCase();
          if (!missingSkillsMap[key]) missingSkillsMap[key] = { skill: skill.trim(), count: 0 };
          missingSkillsMap[key].count++;
        });

        // Confidence from analysis
        if (a.analysis) {
          const rawResp = JSON.parse(a.analysis.rawResponse || '{}');
          if (typeof rawResp.confidence === 'number') {
            confidenceSum += rawResp.confidence;
            confidenceCount++;
          }
        }
      });

      const shortlisted = allApplicants.filter((a) => a.status === 'SHORTLISTED').length;
      const shortlistRate = totalApplicants > 0
        ? Math.round((shortlisted / totalApplicants) * 100)
        : 0;

      const avgScore = scoredCount > 0 ? Math.round(scoreSum / scoredCount) : 0;
      const avgConfidence = confidenceCount > 0 ? Math.round(confidenceSum / confidenceCount) : 0;

      // Top 5 missing skills
      const topMissingSkills = Object.values(missingSkillsMap)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Applications per day — last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentApplicants = allApplicants.filter(
        (a) => new Date(a.createdAt) >= thirtyDaysAgo
      );

      const dailyMap = {};
      recentApplicants.forEach((a) => {
        const date = new Date(a.createdAt).toISOString().split('T')[0];
        dailyMap[date] = (dailyMap[date] || 0) + 1;
      });

      // Fill in zero-count days for the last 30 days
      const applicationsPerDay = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        applicationsPerDay.push({ date: dateStr, count: dailyMap[dateStr] || 0 });
      }

      // Job performance
      const jobPerformance = jobs.map((job) => {
        const jobApplicants = job.applicants;
        const jobShortlisted = jobApplicants.filter((a) => a.status === 'SHORTLISTED').length;
        const jobScores = jobApplicants.filter((a) => a.aiScore !== null).map((a) => a.aiScore);
        const jobAvgScore = jobScores.length > 0
          ? Math.round(jobScores.reduce((s, v) => s + v, 0) / jobScores.length)
          : 0;

        return {
          jobId: job.id,
          jobTitle: job.title,
          totalApplicants: jobApplicants.length,
          shortlisted: jobShortlisted,
          avgScore: jobAvgScore,
        };
      });

      return res.status(200).json({
        success: true,
        data: {
          totalJobs,
          totalApplicants,
          scoreDistribution,
          shortlistRate,
          avgScore,
          avgConfidence,
          topMissingSkills,
          applicationsPerDay,
          jobPerformance,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/analytics/export/:jobId
   * Export all applicants for a job as a CSV file download.
   */
  async exportJobCSV(req, res, next) {
    try {
      const { jobId } = req.params;
      const hrId = req.hr.id;

      // Verify job belongs to this HR
      const job = await prisma.job.findFirst({
        where: { id: jobId, hrId },
      });

      if (!job) {
        return res.status(404).json({ success: false, error: 'Job not found.', code: 'NOT_FOUND' });
      }

      const applicants = await prisma.applicant.findMany({
        where: { jobId },
        include: { analysis: true },
        orderBy: { aiScore: 'desc' },
      });

      const csvStringifier = createObjectCsvStringifier({
        header: [
          { id: 'name', title: 'Name' },
          { id: 'email', title: 'Email' },
          { id: 'appliedDate', title: 'Applied Date' },
          { id: 'aiScore', title: 'AI Score' },
          { id: 'aiConfidence', title: 'AI Confidence' },
          { id: 'matchedSkills', title: 'Matched Skills' },
          { id: 'missingSkills', title: 'Missing Skills' },
          { id: 'aiRecommendation', title: 'AI Recommendation' },
          { id: 'status', title: 'Status' },
          { id: 'questionsGenerated', title: 'Questions Generated' },
        ],
      });

      const records = applicants.map((a) => {
        let confidence = '';
        if (a.analysis?.rawResponse) {
          try {
            const raw = JSON.parse(a.analysis.rawResponse);
            confidence = raw.confidence ?? '';
          } catch (_) {}
        }

        return {
          name: a.name,
          email: a.email,
          appliedDate: new Date(a.createdAt).toLocaleDateString('en-IN'),
          aiScore: a.aiScore !== null ? a.aiScore : 'Pending',
          aiConfidence: confidence || 'N/A',
          matchedSkills: (a.matchedSkills || []).join('; '),
          missingSkills: (a.missingSkills || []).join('; '),
          aiRecommendation: a.aiRecommendation || 'Pending',
          status: a.status,
          questionsGenerated: a.questionsGenerated ? 'Yes' : 'No',
        };
      });

      const safeTitle = job.title.replace(/[^a-zA-Z0-9_-]/g, '_');
      const dateStr = new Date().toISOString().split('T')[0];
      const filename = `applicants-${safeTitle}-${dateStr}.csv`;

      const csvContent =
        csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(records);

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.status(200).send(csvContent);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AnalyticsController();
