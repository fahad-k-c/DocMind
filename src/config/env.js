require('dotenv').config();

const requiredEnvVars = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_KEY',
  'JWT_SECRET',
  'GROQ_API_KEY',
  'HUGGINGFACE_API_KEY',
  'FRONTEND_URL'
];

/**
 * Validate environment variables and export configuration
 */
const validateEnv = () => {
  const missing = [];
  const set = [];

  requiredEnvVars.forEach(v => {
    if (!process.env[v]) {
      missing.push(v);
    } else {
      set.push(v);
    }
  });

  console.log('--- Environment Check ---');
  console.log(`SET: [${set.join(', ')}]`);
  
  if (missing.length > 0) {
    console.error(`MISSING: [${missing.join(', ')}]`);
    throw new Error(`Fatal: Missing required environment variables: ${missing.join(', ')}`);
  }
  console.log('-------------------------');
};

validateEnv();

const config = {
  app: {
    port: process.env.PORT || 5000,
    frontendUrls: (process.env.FRONTEND_URLS || process.env.FRONTEND_URL || 'http://localhost:3000').split(',').map(u => u.trim()),
    nodeEnv: process.env.NODE_ENV || 'development'
  },
  supabase: {
    url: process.env.SUPABASE_URL,
    serviceKey: process.env.SUPABASE_SERVICE_KEY
  },
  jwt: {
    secret: process.env.JWT_SECRET
  },
  groq: {
    apiKey: process.env.GROQ_API_KEY
  },
  hf: {
    apiKey: process.env.HUGGINGFACE_API_KEY
  }
};

module.exports = config;
