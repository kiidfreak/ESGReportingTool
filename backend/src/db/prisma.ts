import { PrismaClient } from '@prisma/client';
import env from '../config/env.js';

// Global variable to store the Prisma client instance
declare global {
  var __prisma: PrismaClient | undefined;
}

// Create Prisma client instance
const createPrismaClient = () => {
  return new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });
};

// Get or create Prisma client instance
export const prisma = globalThis.__prisma ?? createPrismaClient();

// Store the instance globally in development
if (env.NODE_ENV === 'development') {
  globalThis.__prisma = prisma;
}

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

// Database health check
export const checkDatabaseConnection = async (): Promise<boolean> => {
  try {
    // Use a simple query that works with SQLite
    await prisma.$queryRaw`SELECT 1 as test`;
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
};

// Database initialization
export const initializeDatabase = async (): Promise<void> => {
  try {
    // Check connection
    const isConnected = await checkDatabaseConnection();
    if (!isConnected) {
      throw new Error('Failed to connect to database');
    }

    // Generate Prisma client
    await prisma.$connect();
    
    console.log('✅ Database connected successfully');
    console.log('✅ Prisma client generated');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
};

export default prisma;


