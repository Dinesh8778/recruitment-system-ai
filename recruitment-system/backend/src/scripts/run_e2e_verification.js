const axios = require('axios');
const fs = require('fs');
const path = require('path');

const BACKEND_URL = 'http://localhost:5000';

async function verifyAll() {
  console.log('==================================================');
  console.log('🚀 Running E2E API Verification Workflow...');
  console.log('==================================================\n');

  // Load resume file
  const resumePath = 'c:\\tmp\\resume.docx';
  if (!fs.existsSync(resumePath)) {
    console.error(`❌ Error: Resume file not found at ${resumePath}`);
    process.exit(1);
  }
  const fileBuffer = fs.readFileSync(resumePath);

  // 1. HR Sign In
  console.log('👥 Sign in Recruiter (dineshkumarselvaraj31@gmail.com)...');
  let hrToken, hrId;
  try {
    const res = await axios.post(`${BACKEND_URL}/api/auth/login`, {
      email: 'dineshkumarselvaraj31@gmail.com',
      password: 'password123'
    });
    hrToken = res.data.token;
    hrId = res.data.data.id;
    console.log(`✅ HR Login successful. Token: ${hrToken.substring(0, 20)}...`);
  } catch (err) {
    console.error('❌ HR Login failed:', err.response?.data || err.message);
    process.exit(1);
  }

  // 2. HR Create Job Posting
  console.log('\n💼 Creating new Job opening: "Lead Systems Engineer"...');
  let jobId;
  try {
    const res = await axios.post(`${BACKEND_URL}/api/jobs`, {
      title: 'Lead Systems Engineer - AI ML',
      description: 'Role for Lead Systems Engineer skilled in Python, SQL, Docker, React, and Node.js.',
      requiredSkills: ['Python', 'SQL', 'Docker', 'React', 'Node.js'],
      minExperience: 3,
      location: 'Remote',
      status: 'ACTIVE'
    }, {
      headers: { Authorization: `Bearer ${hrToken}` }
    });
    jobId = res.data.data.id;
    console.log(`✅ Job Created. Job ID: ${jobId}`);
  } catch (err) {
    console.error('❌ Job creation failed:', err.response?.data || err.message);
    process.exit(1);
  }

  // 3. Candidate 1 Sign In
  console.log('\n👤 Sign in Candidate 1 (dineshkumarvsbec@gmail.com)...');
  let cand1Token;
  try {
    const res = await axios.post(`${BACKEND_URL}/api/auth/candidate/login`, {
      email: 'dineshkumarvsbec@gmail.com',
      password: 'password123'
    });
    cand1Token = res.data.token;
    console.log(`✅ Candidate 1 Login successful. Token: ${cand1Token.substring(0, 20)}...`);
  } catch (err) {
    console.error('❌ Candidate 1 Login failed:', err.response?.data || err.message);
    process.exit(1);
  }

  // 4. Candidate 1 Apply for Job
  console.log(`📁 Candidate 1 applying to job ${jobId}...`);
  let applicant1Id;
  try {
    const formData = new FormData();
    formData.append('name', 'Dinesh Kumar Candidate');
    formData.append('email', 'dineshkumarvsbec@gmail.com');
    // Using Node 24 native Blob for file upload
    const blob = new Blob([fileBuffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    formData.append('resume', blob, 'resume.docx');

    const res = await axios.post(`${BACKEND_URL}/api/apply/${jobId}`, formData, {
      headers: {
        Authorization: `Bearer ${cand1Token}`
      }
    });
    applicant1Id = res.data.applicantId;
    console.log(`✅ Candidate 1 Applied successfully! Applicant ID: ${applicant1Id}`);
  } catch (err) {
    console.error('❌ Candidate 1 Job Apply failed:', err.response?.data || err.message);
    process.exit(1);
  }

  // 5. Candidate 2 Sign In
  console.log('\n👤 Sign in Candidate 2 (harishvenkatachalam21@gmail.com)...');
  let cand2Token;
  try {
    const res = await axios.post(`${BACKEND_URL}/api/auth/candidate/login`, {
      email: 'harishvenkatachalam21@gmail.com',
      password: 'password123'
    });
    cand2Token = res.data.token;
    console.log(`✅ Candidate 2 Login successful. Token: ${cand2Token.substring(0, 20)}...`);
  } catch (err) {
    console.error('❌ Candidate 2 Login failed:', err.response?.data || err.message);
    process.exit(1);
  }

  // 6. Candidate 2 Apply for Job
  console.log(`📁 Candidate 2 applying to job ${jobId}...`);
  let applicant2Id;
  try {
    const formData = new FormData();
    formData.append('name', 'Harish Candidate');
    formData.append('email', 'harishvenkatachalam21@gmail.com');
    const blob = new Blob([fileBuffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    formData.append('resume', blob, 'resume.docx');

    const res = await axios.post(`${BACKEND_URL}/api/apply/${jobId}`, formData, {
      headers: {
        Authorization: `Bearer ${cand2Token}`
      }
    });
    applicant2Id = res.data.applicantId;
    console.log(`✅ Candidate 2 Applied successfully! Applicant ID: ${applicant2Id}`);
  } catch (err) {
    console.error('❌ Candidate 2 Job Apply failed:', err.response?.data || err.message);
    process.exit(1);
  }

  // 7. Wait for AI parsing and initial email triggers to execute
  console.log('\n⏳ Waiting 8 seconds for Bull queue parsing and N8N workflow initialization...');
  await new Promise(resolve => setTimeout(resolve, 8000));

  // 8. HR Retrieve Applicant Details
  console.log('\n📋 Recruiter checking applicants list for this job...');
  try {
    const res = await axios.get(`${BACKEND_URL}/api/applicants/${jobId}`, {
      headers: { Authorization: `Bearer ${hrToken}` }
    });
    console.log(`✅ Job applicants retrieved count: ${res.data.data.length}`);
    res.data.data.forEach(app => {
      console.log(`   - Candidate Name: ${app.name}, Email: ${app.email}, Status: ${app.status}, score: ${app.aiScore || 'pending'}`);
    });
  } catch (err) {
    console.error('❌ Retrieve applicants list failed:', err.response?.data || err.message);
  }

  // 9. Shortlist Candidate 1
  console.log(`\n⚡ Shortlisting Candidate 1 (${applicant1Id})...`);
  try {
    const res = await axios.patch(`${BACKEND_URL}/api/applicants/${applicant1Id}/status`, {
      status: 'SHORTLISTED'
    }, {
      headers: { Authorization: `Bearer ${hrToken}` }
    });
    console.log(`✅ Status Changed: ${res.data.message}`);
  } catch (err) {
    console.error('❌ Shortlist update failed:', err.response?.data || err.message);
  }

  // 10. Reject Candidate 2
  console.log(`⚡ Rejecting Candidate 2 (${applicant2Id})...`);
  try {
    const res = await axios.patch(`${BACKEND_URL}/api/applicants/${applicant2Id}/status`, {
      status: 'REJECTED'
    }, {
      headers: { Authorization: `Bearer ${hrToken}` }
    });
    console.log(`✅ Status Changed: ${res.data.message}`);
  } catch (err) {
    console.error('❌ Reject update failed:', err.response?.data || err.message);
  }

  // 11. Close the Job Opening
  console.log(`\n🔒 Closing the Job Opening (${jobId})...`);
  try {
    const res = await axios.patch(`${BACKEND_URL}/api/jobs/${jobId}/status`, {
      status: 'CLOSED'
    }, {
      headers: { Authorization: `Bearer ${hrToken}` }
    });
    console.log(`✅ Job recruitment pipeline closed successfully: ${res.data.message}`);
  } catch (err) {
    console.error('❌ Job close failed:', err.response?.data || err.message);
  }

  console.log('\n==================================================');
  console.log('🎉 E2E Verification steps ran successfully!');
  console.log('Check Gmail inbox for:');
  console.log('1. dineshkumarselvaraj31@gmail.com (HR notifications / AI reviews)');
  console.log('2. dineshkumarvsbec@gmail.com (Candidate 1 status changes)');
  console.log('3. harishvenkatachalam21@gmail.com (Candidate 2 status changes)');
  console.log('==================================================');
}

verifyAll();
