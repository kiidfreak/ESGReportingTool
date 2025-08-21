import { Router } from 'express';
import { query } from 'express-validator';
import { prisma } from '../db/prisma.js';
import { authenticateToken, requireRole, validate, AuthenticatedRequest } from '../middleware/index.js';
import { Logger } from '../config/logger.js';
import { 
  calculateMetricValue, 
  calculateCategoryScore, 
  calculateComplianceScore, 
  getDashboardData 
} from '../services/esgCalculationService.js';

const router = Router();

// Validation schemas
const metricCalculationValidation = [
  query('metricId').isString().trim().notEmpty().withMessage('Metric ID is required'),
  query('reportingPeriod').optional().isString().trim(),
  query('facilityId').optional().isString().trim(),
];

const categoryCalculationValidation = [
  query('categoryId').isString().trim().notEmpty().withMessage('Category ID is required'),
  query('reportingPeriod').optional().isString().trim(),
];

const complianceValidation = [
  query('framework').optional().isString().trim(),
  query('reportingPeriod').optional().isString().trim(),
];

/**
 * @route   GET /esg-calculations/metric/:metricId
 * @desc    Calculate ESG metric value
 * @access  Private (Authenticated users)
 */
router.get('/metric/:metricId', 
  authenticateToken, 
  validate(metricCalculationValidation),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { metricId } = req.params;
      const { reportingPeriod, facilityId } = req.query;

      const result = await calculateMetricValue(
        metricId,
        req.user!.orgId,
        reportingPeriod as string,
        facilityId as string
      );

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'No data available for calculation'
        });
      }

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      Logger.error('Metric calculation request failed', { 
        error, 
        metricId: req.params.metricId, 
        userId: req.user?.id 
      });
      res.status(500).json({
        success: false,
        error: 'Metric calculation failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
);

/**
 * @route   GET /esg-calculations/category/:categoryId
 * @desc    Calculate ESG category score
 * @access  Private (Authenticated users)
 */
router.get('/category/:categoryId', 
  authenticateToken, 
  validate(categoryCalculationValidation),
  async (req, res) => {
    try {
      const { categoryId } = req.params;
      const { reportingPeriod } = req.query;

      const result = await calculateCategoryScore(
        categoryId,
        req.user!.orgId,
        reportingPeriod as string
      );

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Category not found or no data available'
        });
      }

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      Logger.error('Category calculation request failed', { 
        error, 
        categoryId: req.params.categoryId, 
        userId: req.user?.id 
      });
      res.status(500).json({
        success: false,
        error: 'Category calculation failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
);

/**
 * @route   GET /esg-calculations/compliance
 * @desc    Calculate overall ESG compliance score
 * @access  Private (Authenticated users)
 */
router.get('/compliance', 
  authenticateToken, 
  validate(complianceValidation),
  async (req, res) => {
    try {
      const { framework = 'GRI', reportingPeriod } = req.query;

      const result = await calculateComplianceScore(
        req.user!.orgId,
        framework as string,
        reportingPeriod as string
      );

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      Logger.error('Compliance calculation request failed', { 
        error, 
        userId: req.user?.id 
      });
      res.status(500).json({
        success: false,
        error: 'Compliance calculation failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
);

/**
 * @route   GET /esg-calculations/dashboard
 * @desc    Get ESG performance dashboard data
 * @access  Private (Authenticated users)
 */
router.get('/dashboard', 
  authenticateToken, 
  async (req, res) => {
    try {
      const result = await getDashboardData(req.user!.orgId);

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      Logger.error('Dashboard data request failed', { 
        error, 
        userId: req.user?.id 
      });
      res.status(500).json({
        success: false,
        error: 'Dashboard data retrieval failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
);

/**
 * @route   GET /esg-calculations/trends
 * @desc    Get ESG performance trends over time
 * @access  Private (Authenticated users)
 */
router.get('/trends', 
  authenticateToken, 
  async (req, res) => {
    try {
      const { 
        metricIds, 
        startDate, 
        endDate, 
        facilityIds,
        groupBy = 'month' 
      } = req.query;

      const trends = await calculateTrends(
        req.user!.orgId,
        metricIds as string,
        startDate as string,
        endDate as string,
        facilityIds as string,
        groupBy as string
      );

      res.json({
        success: true,
        data: trends
      });

    } catch (error) {
      Logger.error('Trends calculation request failed', { 
        error, 
        userId: req.user?.id 
      });
      res.status(500).json({
        success: false,
        error: 'Trends calculation failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
);

/**
 * @route   GET /esg-calculations/benchmarks
 * @desc    Get ESG performance benchmarks and comparisons
 * @access  Private (Authenticated users)
 */
router.get('/benchmarks', 
  authenticateToken, 
  async (req, res) => {
    try {
      const { 
        industry, 
        size, 
        region,
        framework = 'GRI'
      } = req.query;

      const benchmarks = await getBenchmarks(
        req.user!.orgId,
        industry as string,
        size as string,
        region as string,
        framework as string
      );

      res.json({
        success: true,
        data: benchmarks
      });

    } catch (error) {
      Logger.error('Benchmarks request failed', { 
        error, 
        userId: req.user?.id 
      });
      res.status(500).json({
        success: false,
        error: 'Benchmarks retrieval failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
);

/**
 * @route   POST /esg-calculations/bulk
 * @desc    Calculate multiple ESG metrics in bulk
 * @access  Private (Authenticated users)
 */
router.post('/bulk', 
  authenticateToken, 
  requireRole(['admin', 'user']),
  async (req, res) => {
    try {
      const { 
        metricIds, 
        reportingPeriod, 
        facilityIds 
      } = req.body;

      if (!metricIds || !Array.isArray(metricIds)) {
        return res.status(400).json({
          success: false,
          error: 'Metric IDs array is required'
        });
      }

      const results = [];
      const errors = [];

      for (const metricId of metricIds) {
        try {
          const result = await calculateMetricValue(
            metricId,
            req.user!.orgId,
            reportingPeriod,
            facilityIds?.[0] // For now, use first facility if multiple
          );
          
          if (result) {
            results.push(result);
          }
        } catch (error) {
          errors.push({
            metricId,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }

      res.json({
        success: true,
        data: {
          results,
          errors,
          total: metricIds.length,
          successful: results.length,
          failed: errors.length
        }
      });

    } catch (error) {
      Logger.error('Bulk calculation request failed', { 
        error, 
        userId: req.user?.id 
      });
      res.status(500).json({
        success: false,
        error: 'Bulk calculation failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
);

// Helper functions
async function calculateTrends(
  orgId: string,
  metricIds?: string,
  startDate?: string,
  endDate?: string,
  facilityIds?: string,
  groupBy: string = 'month'
): Promise<any[]> {
  // This would implement trend calculation logic
  // For now, return placeholder data
  return [
    {
      period: '2024-Q1',
      metrics: [],
      trends: {}
    }
  ];
}

async function getBenchmarks(
  orgId: string,
  industry?: string,
  size?: string,
  region?: string,
  framework: string = 'GRI'
): Promise<any> {
  // This would implement benchmark comparison logic
  // For now, return placeholder data
  return {
    industry: industry || 'General',
    size: size || 'Medium',
    region: region || 'Global',
    framework,
    benchmarks: [],
    comparisons: []
  };
}

export default router;
