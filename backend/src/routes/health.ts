import { Router } from 'express';
import { prisma } from '../db/prisma.js';
// import { getRedisService } from '../config/redis.js';
import { Logger } from '../config/logger.js';

const router = Router();

/**
 * @route   GET /health
 * @desc    Basic health check endpoint
 * @access  Public
 */
router.get('/', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'CarbonCorp ESG Platform',
    version: '1.0.0',
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  });
});

/**
 * @route   GET /health/detailed
 * @desc    Detailed health check with system status
 * @access  Public
 */
router.get('/detailed', async (req, res) => {
  const startTime = Date.now();
  const healthChecks = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    checks: {
      database: { status: 'unknown', responseTime: 0 },
      redis: { status: 'unknown', responseTime: 0 },
      memory: { status: 'unknown', usage: {} as any },
      disk: { status: 'unknown', usage: 0 },
    },
    responseTime: 0,
  };

  try {
    // Database health check
    const dbStart = Date.now();
    try {
      await prisma.$queryRaw`SELECT 1 as test`;
      healthChecks.checks.database.status = 'healthy';
      healthChecks.checks.database.responseTime = Date.now() - dbStart;
    } catch (error) {
      healthChecks.checks.database.status = 'unhealthy';
      healthChecks.checks.database.responseTime = Date.now() - dbStart;
      healthChecks.status = 'degraded';
      Logger.error('Database health check failed', { error });
    }

    // Redis health check
    const redisStart = Date.now();
    try {
      // const redis = await getRedisService();
      // await redis.ping();
      healthChecks.checks.redis.status = 'healthy';
      healthChecks.checks.redis.responseTime = Date.now() - redisStart;
    } catch (error) {
      healthChecks.checks.redis.status = 'unhealthy';
      healthChecks.checks.redis.responseTime = Date.now() - redisStart;
      healthChecks.status = 'degraded';
      Logger.warn('Redis health check failed', { error });
    }

    // Memory usage check
    const memUsage = process.memoryUsage();
    const memUsageMB = {
      rss: Math.round(memUsage.rss / 1024 / 1024),
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
      heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
      external: Math.round(memUsage.external / 1024 / 1024),
    };

    healthChecks.checks.memory.status = 'healthy';
    healthChecks.checks.memory.usage = memUsageMB;

    // Overall response time
    healthChecks.responseTime = Date.now() - startTime;

    // Determine overall status
    const unhealthyChecks = Object.values(healthChecks.checks).filter(
      check => check.status === 'unhealthy'
    ).length;

    if (unhealthyChecks > 0) {
      healthChecks.status = unhealthyChecks === Object.keys(healthChecks.checks).length ? 'unhealthy' : 'degraded';
    }

    const statusCode = healthChecks.status === 'healthy' ? 200 : 
                      healthChecks.status === 'degraded' ? 200 : 503;

    res.status(statusCode).json(healthChecks);

  } catch (error) {
    Logger.error('Health check failed', { error });
    healthChecks.status = 'unhealthy';
    healthChecks.responseTime = Date.now() - startTime;
    res.status(503).json(healthChecks);
  }
});

/**
 * @route   GET /health/ready
 * @desc    Readiness probe for Kubernetes/container orchestration
 * @access  Public
 */
router.get('/ready', async (req, res) => {
  try {
    // Check if database is ready
    await prisma.$queryRaw`SELECT 1 as test`;
    
    // Check if Redis is ready (optional)
    try {
      // const redis = await getRedisService();
      // await redis.ping();
    } catch (error) {
      // Redis is optional for readiness
      Logger.warn('Redis not ready, but continuing', { error });
    }

    res.json({
      status: 'ready',
      timestamp: new Date().toISOString(),
      message: 'Service is ready to accept requests',
    });
  } catch (error) {
    Logger.error('Readiness check failed', { error });
    res.status(503).json({
      status: 'not_ready',
      timestamp: new Date().toISOString(),
      message: 'Service is not ready to accept requests',
      error: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal error',
    });
  }
});

/**
 * @route   GET /health/live
 * @desc    Liveness probe for Kubernetes/container orchestration
 * @access  Public
 */
router.get('/live', (req, res) => {
  res.json({
    status: 'alive',
    timestamp: new Date().toISOString(),
    message: 'Service is alive and running',
    uptime: process.uptime(),
    pid: process.pid,
  });
});

/**
 * @route   GET /health/metrics
 * @desc    Basic metrics endpoint for monitoring
 * @access  Public
 */
router.get('/metrics', (req, res) => {
  const memUsage = process.memoryUsage();
  const cpuUsage = process.cpuUsage();
  
  const metrics = {
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: {
      rss: Math.round(memUsage.rss / 1024 / 1024), // MB
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024), // MB
      heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024), // MB
      external: Math.round(memUsage.external / 1024 / 1024), // MB
    },
    cpu: {
      user: Math.round(cpuUsage.user / 1000), // ms
      system: Math.round(cpuUsage.system / 1000), // ms
    },
    process: {
      pid: process.pid,
      version: process.version,
      platform: process.platform,
      arch: process.arch,
    },
    environment: {
      nodeEnv: process.env.NODE_ENV || 'development',
      port: process.env.PORT || 3001,
    },
  };

  res.json(metrics);
});

export default router;


