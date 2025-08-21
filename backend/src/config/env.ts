import { config } from 'dotenv';
import { z } from 'zod';

// Load environment variables
config();

// Environment variable validation schema
const envSchema = z.object({
  // Server Configuration
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  PORT: z.string().transform(Number).default('3001'),
  HOST: z.string().default('localhost'),

  // Database Configuration - now optional since we're using SQLite
  // DATABASE_URL: z.string().optional(),
  
  // Redis Configuration
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().transform(Number).default('6379'),
  REDIS_PASSWORD: z.string().optional(),
  REDIS_DB: z.string().transform(Number).default('0'),

  // Authentication & Security
  JWT_SECRET: z.string().default('dev-jwt-secret-key-change-in-production'),
  JWT_EXPIRES_IN: z.string().default('24h'),
  BCRYPT_ROUNDS: z.string().transform(Number).default('12'),
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('900000'), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),

  // File Upload
  MAX_FILE_SIZE: z.string().transform(Number).default('10485760'), // 10MB
  UPLOAD_DIR: z.string().default('./uploads'),

  // External Services
  OPENAI_API_KEY: z.string().optional(),
  SUPABASE_URL: z.string().optional(),
  SUPABASE_ANON_KEY: z.string().optional(),
  SUPABASE_SERVICE_KEY: z.string().optional(),

  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  LOG_FILE: z.string().default('./logs/app.log'),

  // CORS
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  
  // Monitoring
  ENABLE_METRICS: z.string().transform(Boolean).default('false'),
  METRICS_PORT: z.string().transform(Number).default('9090'),

  // Email (for notifications)
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().transform(Number).optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  FROM_EMAIL: z.string().optional(),

  // AI Service
  AI_SERVICE_URL: z.string().optional(),
  AI_SERVICE_API_KEY: z.string().optional(),

  // Compliance Frameworks
  ENABLE_CSRD: z.string().transform(Boolean).default('true'),
  ENABLE_ISSB: z.string().transform(Boolean).default('true'),
  ENABLE_GRI: z.string().transform(Boolean).default('true'),
});

// Parse and validate environment variables
const env = envSchema.parse(process.env);

// Export validated environment variables
export default {
  // Server
  NODE_ENV: env.NODE_ENV,
  PORT: env.PORT,
  HOST: env.HOST,

  // Database - not needed for SQLite
  // DATABASE_URL: env.DATABASE_URL,

  // Redis
  REDIS: {
    HOST: env.REDIS_HOST,
    PORT: env.REDIS_PORT,
    PASSWORD: env.REDIS_PASSWORD,
    DB: env.REDIS_DB,
  },

  // JWT
  JWT: {
    SECRET: env.JWT_SECRET,
    EXPIRES_IN: env.JWT_EXPIRES_IN,
  },

  // Security
  BCRYPT_ROUNDS: env.BCRYPT_ROUNDS,

  // Rate Limiting
  RATE_LIMIT: {
    WINDOW_MS: env.RATE_LIMIT_WINDOW_MS,
    MAX_REQUESTS: env.RATE_LIMIT_MAX_REQUESTS,
  },

  // File Upload
  UPLOAD: {
    MAX_FILE_SIZE: env.MAX_FILE_SIZE,
    UPLOAD_DIR: env.UPLOAD_DIR,
  },

  // External Services
  OPENAI_API_KEY: env.OPENAI_API_KEY,
  SUPABASE: {
    URL: env.SUPABASE_URL,
    ANON_KEY: env.OPENAI_API_KEY,
    SERVICE_KEY: env.SUPABASE_SERVICE_KEY,
  },

  // Logging
  LOG: {
    LEVEL: env.LOG_LEVEL,
    FILE: env.LOG_FILE,
  },

  // CORS
  CORS_ORIGIN: env.CORS_ORIGIN,

  // Monitoring
  METRICS: {
    ENABLED: env.ENABLE_METRICS,
    PORT: env.METRICS_PORT,
  },

  // Email
  SMTP: {
    HOST: env.SMTP_HOST,
    PORT: env.SMTP_PORT,
    USER: env.SMTP_USER,
    PASS: env.SMTP_PASS,
  },
  FROM_EMAIL: env.FROM_EMAIL,

  // AI Service
  AI_SERVICE: {
    URL: env.AI_SERVICE_URL,
    API_KEY: env.AI_SERVICE_API_KEY,
  },

  // Compliance
  COMPLIANCE: {
    CSRD: env.ENABLE_CSRD,
    ISSB: env.ENABLE_ISSB,
    GRI: env.ENABLE_GRI,
  },
};

// Type exports
export type Environment = typeof env;
export type NodeEnv = Environment['NODE_ENV'];
export type LogLevel = Environment['LOG_LEVEL'];


