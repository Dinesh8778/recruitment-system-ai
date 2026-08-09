const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from the root .env relative to this directory
dotenv.config({ path: path.join(__dirname, '../../.env') });

const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'GROQ_API_KEY',
  'FRONTEND_URL'
];

const missingEnvVars = requiredEnvVars.filter((varName) => !process.env[varName]);

if (missingEnvVars.length > 0) {
  throw new Error(
    `FATAL CONFIGURATION ERROR: Missing required environment variable(s): ${missingEnvVars.join(', ')}. App startup aborted.`
  );
}

const config = {
  dbUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  groqApiKey: process.env.GROQ_API_KEY,
  frontendUrl: process.env.FRONTEND_URL,
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  n8nWebhookUrl: process.env.N8N_WEBHOOK_URL,
  n8nApiUrl: process.env.N8N_API_URL,
  n8nApiKey: process.env.N8N_API_KEY,
  emailHost: process.env.EMAIL_HOST || 'smtp.gmail.com',
  emailPort: parseInt(process.env.EMAIL_PORT, 10) || 587,
  emailUser: process.env.EMAIL_USER || '',
  emailPass: process.env.EMAIL_PASS || '',
  emailFrom: process.env.EMAIL_FROM || '"TalentAI Recruitment" <noreply@talentai.com>',
  companyName: process.env.COMPANY_NAME || 'TalentAI'
};

module.exports = config;
