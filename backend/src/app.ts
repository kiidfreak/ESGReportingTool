import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import path from 'path';

// Import configurations
import env from './config/env.js';
import { initializeDatabase } from './db/prisma.js';
// import { getRedisService } from './config/redis.js';
import { Logger } from './config/logger.js';

// Import middleware
import middleware from './middleware/index.js';

// Import routes
import authRoutes from './routes/auth.js';
import healthRoutes from './routes/health.js';
import organizationsRoutes from './routes/organizations.js';
import usersRoutes from './routes/users.js';
import esgCategoriesRoutes from './routes/esgCategories.js';
import esgMetricsRoutes from './routes/esgMetrics.js';
import dataImportRoutes from './routes/dataImport.js';
import esgCalculationsRoutes from './routes/esgCalculations.js';

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'CarbonCorp ESG Platform API',
      version: '1.0.0',
      description: 'Comprehensive ESG reporting and sustainability management platform',
      contact: {
        name: 'CarbonCorp Team',
        email: 'support@carboncorp.com',
      },
    },
    servers: [
      {
        url: `http://${env.HOST}:${env.PORT}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        apiKey: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts', './src/app.ts'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Create Express app
const app = express();
const server = createServer(app);

// Create Socket.IO server
const io = new SocketIOServer(server, {
  cors: {
    origin: env.CORS_ORIGIN,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  Logger.info('Client connected', { socketId: socket.id });

  socket.on('join-organization', (orgId: string) => {
    socket.join(`org:${orgId}`);
    Logger.info('Client joined organization room', { socketId: socket.id, orgId });
  });

  socket.on('leave-organization', (orgId: string) => {
    socket.leave(`org:${orgId}`);
    Logger.info('Client left organization room', { socketId: socket.id, orgId });
  });

  socket.on('disconnect', () => {
    Logger.info('Client disconnected', { socketId: socket.id });
  });
});

// Make Socket.IO available to routes
app.set('io', io);

// Apply middleware
app.use(middleware.cors);
app.use(middleware.helmet);
app.use(middleware.compression);
app.use(middleware.rateLimit);
app.use(middleware.morgan);
app.use(middleware.responseTime);
app.use(middleware.requestSizeLimit);

// Body parsing middleware
app.use(express.json({ limit: env.UPLOAD.MAX_FILE_SIZE }));
app.use(express.urlencoded({ extended: true, limit: env.UPLOAD.MAX_FILE_SIZE }));

// Static files
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
    version: '1.0.0',
  });
});

// API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'CarbonCorp ESG Platform API',
}));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/organizations', organizationsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/esg-categories', esgCategoriesRoutes);
app.use('/api/esg-metrics', esgMetricsRoutes);
app.use('/api/data-import', dataImportRoutes);
app.use('/api/esg-calculations', esgCalculationsRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to CarbonCorp ESG Platform API',
    version: '1.0.0',
    documentation: '/api-docs',
    health: '/health',
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.originalUrl,
  });
});

// Error handling middleware (must be last)
app.use(middleware.errorHandler);

// Graceful shutdown
process.on('SIGTERM', () => {
  Logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    Logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  Logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    Logger.info('HTTP server closed');
    process.exit(0);
  });
});

// Application initialization
export const initializeApp = async (): Promise<void> => {
  try {
    Logger.info('🚀 Initializing CarbonCorp ESG Platform...');

    // Initialize database
    await initializeDatabase();
    Logger.info('✅ Database initialized');

    // Initialize Redis
    // try {
    //   const redis = await getRedisService();
    //   await redis.ping();
    //   Logger.info('✅ Redis initialized');
    // } catch (error) {
    //   Logger.warn('⚠️ Redis not available, some features may be limited', { error });
    // }

    Logger.info('✅ Application initialization complete');
  } catch (error) {
    Logger.error('❌ Application initialization failed', { error });
    throw error;
  }
};

// Start server
export const startServer = async (): Promise<void> => {
  try {
    await initializeApp();

    server.listen(env.PORT, env.HOST, () => {
      Logger.info(`🚀 Server running on http://${env.HOST}:${env.PORT}`);
      Logger.info(`📚 API Documentation: http://${env.HOST}:${env.PORT}/api-docs`);
      Logger.info(`🏥 Health Check: http://${env.HOST}:${env.PORT}/health`);
      Logger.info(`🌍 Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    Logger.error('Failed to start server', { error });
    process.exit(1);
  }
};

// Export for testing
export { app, server, io };

// Start server if this file is run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  startServer();
}


