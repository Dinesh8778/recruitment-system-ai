const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

function toObjectId(uuid) {
  if (!uuid) return null;
  const hex = uuid.replace(/-/g, '').toLowerCase();
  if (hex.length < 24) {
    return hex.padEnd(24, '0');
  }
  return hex.substring(0, 24);
}

function parseDate(str) {
  return str ? new Date(str) : null;
}

async function runMigration() {
  console.log('🚀 Starting Data Migration: PostgreSQL JSON Dumps to MongoDB...');

  const report = {
    hr: { postgres: 0, mongodb: 0, failed: 0 },
    job: { postgres: 0, mongodb: 0, failed: 0 },
    applicant: { postgres: 0, mongodb: 0, failed: 0 },
    aianalysis: { postgres: 0, mongodb: 0, failed: 0 },
    interviewquestion: { postgres: 0, mongodb: 0, failed: 0 },
    note: { postgres: 0, mongodb: 0, failed: 0 },
    auditlog: { postgres: 0, mongodb: 0, failed: 0 },
  };

  const dumpDir = 'c:/tmp';

  // 1. Migrate HR Records
  const hrsPath = path.join(dumpDir, 'hr_dump.json');
  if (fs.existsSync(hrsPath)) {
    const hrs = JSON.parse(fs.readFileSync(hrsPath, 'utf8'));
    report.hr.postgres = hrs.length;
    console.log(`\n👥 Migrating HR representative records (${hrs.length} detected)...`);
    for (const h of hrs) {
      try {
        await prisma.hR.create({
          data: {
            id: toObjectId(h.id),
            name: h.name,
            email: h.email,
            password: h.password,
            role: h.role,
            createdAt: parseDate(h.createdAt),
          },
        });
        report.hr.mongodb++;
      } catch (err) {
        console.error(`❌ Failed to migrate HR record ${h.email}:`, err.message);
        report.hr.failed++;
      }
    }
  }

  // 2. Migrate Job Openings
  const jobsPath = path.join(dumpDir, 'job_dump.json');
  if (fs.existsSync(jobsPath)) {
    const jobs = JSON.parse(fs.readFileSync(jobsPath, 'utf8'));
    report.job.postgres = jobs.length;
    console.log(`\n💼 Migrating Job postings (${jobs.length} detected)...`);
    for (const j of jobs) {
      try {
        await prisma.job.create({
          data: {
            id: toObjectId(j.id),
            title: j.title,
            description: j.description,
            requiredSkills: j.requiredSkills,
            minExperience: j.minExperience,
            location: j.location,
            status: j.status,
            createdAt: parseDate(j.createdAt),
            hrId: toObjectId(j.hrId),
          },
        });
        report.job.mongodb++;
      } catch (err) {
        console.error(`❌ Failed to migrate Job record ${j.title}:`, err.message);
        report.job.failed++;
      }
    }
  }

  // 3. Migrate Applicants
  const applicantsPath = path.join(dumpDir, 'applicant_dump.json');
  if (fs.existsSync(applicantsPath)) {
    const applicants = JSON.parse(fs.readFileSync(applicantsPath, 'utf8'));
    report.applicant.postgres = applicants.length;
    console.log(`\n📄 Migrating Applicants (${applicants.length} detected)...`);
    for (const a of applicants) {
      try {
        await prisma.applicant.create({
          data: {
            id: toObjectId(a.id),
            name: a.name,
            email: a.email,
            resumeFile: a.resumeFile,
            resumeText: a.resumeText,
            status: a.status,
            aiScore: a.aiScore,
            matchedSkills: a.matchedSkills,
            missingSkills: a.missingSkills,
            aiRecommendation: a.aiRecommendation,
            aiSummary: a.aiSummary,
            questionsGenerated: a.questionsGenerated,
            createdAt: parseDate(a.createdAt),
            jobId: toObjectId(a.jobId),
          },
        });
        report.applicant.mongodb++;
      } catch (err) {
        console.error(`❌ Failed to migrate Applicant record ${a.email}:`, err.message);
        report.applicant.failed++;
      }
    }
  }

  // 4. Migrate AI Analysis Results
  const aianalysisPath = path.join(dumpDir, 'aianalysis_dump.json');
  if (fs.existsSync(aianalysisPath)) {
    const analyses = JSON.parse(fs.readFileSync(aianalysisPath, 'utf8'));
    report.aianalysis.postgres = analyses.length;
    console.log(`\n🤖 Migrating AI analysis results (${analyses.length} detected)...`);
    for (const ai of analyses) {
      try {
        await prisma.aIAnalysis.create({
          data: {
            id: toObjectId(ai.id),
            score: ai.score,
            matchedSkills: ai.matchedSkills,
            missingSkills: ai.missingSkills,
            recommendation: ai.recommendation,
            summary: ai.summary,
            rawResponse: ai.rawResponse,
            experienceYears: ai.experienceYears,
            processedAt: parseDate(ai.processedAt),
            applicantId: toObjectId(ai.applicantId),
          },
        });
        report.aianalysis.mongodb++;
      } catch (err) {
        console.error(`❌ Failed to migrate AIAnalysis ${ai.id}:`, err.message);
        report.aianalysis.failed++;
      }
    }
  }

  // 5. Migrate Interview Questions
  const questionsPath = path.join(dumpDir, 'interviewquestion_dump.json');
  if (fs.existsSync(questionsPath)) {
    const questions = JSON.parse(fs.readFileSync(questionsPath, 'utf8'));
    report.interviewquestion.postgres = questions.length;
    console.log(`\n❓ Migrating Interview Questions (${questions.length} detected)...`);
    for (const q of questions) {
      try {
        await prisma.interviewQuestion.create({
          data: {
            id: toObjectId(q.id),
            category: q.category,
            question: q.question,
            intent: q.intent,
            createdAt: parseDate(q.createdAt),
            applicantId: toObjectId(q.applicantId),
          },
        });
        report.interviewquestion.mongodb++;
      } catch (err) {
        console.error(`❌ Failed to migrate InterviewQuestion ${q.id}:`, err.message);
        report.interviewquestion.failed++;
      }
    }
  }

  // 6. Migrate Notes
  const notesPath = path.join(dumpDir, 'note_dump.json');
  if (fs.existsSync(notesPath)) {
    const notes = JSON.parse(fs.readFileSync(notesPath, 'utf8'));
    report.note.postgres = notes.length;
    console.log(`\n✍️ Migrating Notes (${notes.length} detected)...`);
    for (const n of notes) {
      try {
        await prisma.note.create({
          data: {
            id: toObjectId(n.id),
            content: n.content,
            createdAt: parseDate(n.createdAt),
            applicantId: toObjectId(n.applicantId),
            hrId: toObjectId(n.hrId),
          },
        });
        report.note.mongodb++;
      } catch (err) {
        console.error(`❌ Failed to migrate Note ${n.id}:`, err.message);
        report.note.failed++;
      }
    }
  }

  // 7. Migrate Audit Logs
  const auditLogsPath = path.join(dumpDir, 'auditlog_dump.json');
  if (fs.existsSync(auditLogsPath)) {
    const logs = JSON.parse(fs.readFileSync(auditLogsPath, 'utf8'));
    report.auditlog.postgres = logs.length;
    console.log(`\n📋 Migrating Security Audit Logs (${logs.length} detected)...`);
    for (const l of logs) {
      try {
        await prisma.auditLog.create({
          data: {
            id: toObjectId(l.id),
            action: l.action,
            oldValue: l.oldValue,
            newValue: l.newValue,
            createdAt: parseDate(l.createdAt),
            hrId: l.hrId ? toObjectId(l.hrId) : null,
            applicantId: l.applicantId ? toObjectId(l.applicantId) : null,
          },
        });
        report.auditlog.mongodb++;
      } catch (err) {
        console.error(`❌ Failed to migrate AuditLog ${l.id}:`, err.message);
        report.auditlog.failed++;
      }
    }
  }

  console.log('\n=============================================');
  console.log('🎉 Migration Completed. Summary Table:');
  console.table(report);
  console.log('=============================================');
}

runMigration()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
