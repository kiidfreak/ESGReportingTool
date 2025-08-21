import { Router } from 'express';
import authRoutes from './auth.js';
import healthRoutes from './health.js';
import organizationRoutes from './organizations.js';
import userRoutes from './users.js';
import esgCategoryRoutes from './esgCategories.js';
import esgMetricRoutes from './esgMetrics.js';

const router = Router();

// Mount route modules
router.use('/auth', authRoutes);
router.use('/health', healthRoutes);
router.use('/organizations', organizationRoutes);
router.use('/users', userRoutes);
router.use('/esg-categories', esgCategoryRoutes);
router.use('/esg-metrics', esgMetricRoutes);

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    message: 'CarbonCorp ESG Platform API',
    version: '1.0.0',
    documentation: '/api-docs',
    endpoints: {
      auth: '/auth',
      health: '/health',
      organizations: '/organizations',
      users: '/users',
      'esg-categories': '/esg-categories',
      'esg-metrics': '/esg-metrics',
    },
    timestamp: new Date().toISOString(),
  });
});

export default router;


