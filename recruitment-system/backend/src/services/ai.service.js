const https = require('https');
const config = require('../config/env');
const logger = require('../utils/logger');

/**
 * Triggers API completion request to Groq Cloud endpoint.
 * Enforces JSON response model to ensure structural output compatibility.
 */
const callGroqAPI = (prompt, maxTokens = 1500) => {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: maxTokens,
      temperature: 0,
      response_format: { type: 'json_object' },
    });

    const options = {
      hostname: 'api.groq.com',
      path: '/openai/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.groqApiKey}`,
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const parsed = JSON.parse(body);
            const content = parsed.choices[0].message.content;
            resolve(content);
          } catch (e) {
            reject(new Error(`Failed to parse Groq response: ${e.message}. Response body: ${body}`));
          }
        } else {
          reject(new Error(`Groq API returned error status ${res.statusCode}. Body: ${body}`));
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    req.write(postData);
    req.end();
  });
};

/**
 * Asserts structural checklist compliance for parsed candidate analysis JSON payloads.
 */
const validateAIResponse = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('Response is not an object');
  }
  if (typeof data.score !== 'number' || data.score < 0 || data.score > 100) {
    throw new Error('score must be an integer 0-100');
  }
  if (typeof data.confidence !== 'number' || data.confidence < 0 || data.confidence > 100) {
    throw new Error('confidence must be an integer 0-100');
  }
  if (!Array.isArray(data.matchedSkills)) {
    throw new Error('matchedSkills must be an array');
  }
  if (!Array.isArray(data.missingSkills)) {
    throw new Error('missingSkills must be an array');
  }
  if (data.recommendation !== 'Shortlist' && data.recommendation !== 'Reject') {
    throw new Error('recommendation must be exactly "Shortlist" or "Reject"');
  }
  if (typeof data.summary !== 'string' || !data.summary.trim()) {
    throw new Error('summary must be a non-empty string');
  }
};

/**
 * Asserts structural checklist compliance for parsed interview questions.
 */
const validateQuestionsResponse = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('Response is not an object');
  }
  if (!Array.isArray(data.questions) || data.questions.length !== 5) {
    throw new Error('questions array must contain exactly 5 items');
  }
  data.questions.forEach((q, idx) => {
    if (typeof q.category !== 'string' || !q.category.trim()) {
      throw new Error(`Question at index ${idx} is missing "category"`);
    }
    if (typeof q.question !== 'string' || !q.question.trim()) {
      throw new Error(`Question at index ${idx} is missing "question"`);
    }
    if (typeof q.intent !== 'string' || !q.intent.trim()) {
      throw new Error(`Question at index ${idx} is missing "intent"`);
    }
  });
};

/**
 * Performs analysis against candidate resume text mapping job criteria requirements.
 */
const analyzeResume = async (jobDescription, requiredSkills, resumeText, minExperience) => {
  const prompt = `You are an AI recruitment assistant. Analyze the candidate's resume against the job requirements.

Job Description:
${jobDescription}

Required Skills: ${requiredSkills.join(', ')}
Minimum Experience: ${minExperience} years

Resume:
${resumeText}

Return ONLY a valid JSON object. No markdown. No explanation. No extra text.

{
  "score": <integer 0-100>,
  "confidence": <integer 0-100 — how confident you are in this score based on resume clarity>,
  "matchedSkills": ["matched required skills"],
  "missingSkills": ["missing required skills"],
  "recommendation": "Shortlist" or "Reject",
  "summary": "2-3 sentence candidate summary, factual only",
  "experienceYears": <estimated years of experience as integer, or null if unclear>,
  "redFlags": ["any concerns like gaps, unverifiable claims, very short stints — empty array if none"]
}

Score 70 and above = Shortlist. Below 70 = Reject. Confidence below 40 means the resume was unclear.`;

  try {
    const rawResult = await callGroqAPI(prompt, 1500);
    const parsed = JSON.parse(rawResult);
    validateAIResponse(parsed);
    return parsed;
  } catch (err) {
    logger.error('Error during call to Groq resume analysis API:', err);
    throw err;
  }
};

/**
 * Tailwind-constructs interview questions tailored to candidates resume profile.
 */
const generateInterviewQuestions = async (jobDescription, requiredSkills, resumeText, analysis) => {
  const prompt = `You are a technical interviewer preparing for a candidate interview.

Job Description: ${jobDescription}
Required Skills: ${requiredSkills.join(', ')}

Candidate Resume:
${resumeText}

AI Analysis of Candidate:
- Score: ${analysis.score}%
- Matched Skills: ${analysis.matchedSkills.join(', ')}
- Missing Skills: ${analysis.missingSkills.join(', ')}
- Summary: ${analysis.summary}

Generate exactly 5 interview questions tailored specifically to THIS candidate.
Questions must reference their actual experience, not generic questions.

Return ONLY valid JSON. No markdown. No explanation.

{
  "questions": [
    {
      "category": "Technical Verification",
      "question": "specific question about skill they claim to have",
      "intent": "what you're testing with this question"
    },
    {
      "category": "Skill Depth",
      "question": "deeper follow-up on their strongest claimed skill",
      "intent": "what you're testing"
    },
    {
      "category": "Gap Assessment",
      "question": "question about a skill they're missing — assess learning ability",
      "intent": "what you're testing"
    },
    {
      "category": "Problem Solving",
      "question": "scenario-based question using their tech stack",
      "intent": "what you're testing"
    },
    {
      "category": "Role Scenario",
      "question": "real-world scenario they would face in this specific job",
      "intent": "what you're testing"
    }
  ]
}`;

  try {
    const rawResult = await callGroqAPI(prompt, 1500);
    const parsed = JSON.parse(rawResult);
    validateQuestionsResponse(parsed);
    return parsed;
  } catch (err) {
    logger.error('Error during call to Groq generate interview questions API:', err);
    throw err;
  }
};

module.exports = {
  analyzeResume,
  generateInterviewQuestions,
};
