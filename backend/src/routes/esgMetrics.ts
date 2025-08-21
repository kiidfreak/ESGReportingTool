import { Router } from 'express';
import { body } from 'express-validator';
import { prisma } from '../db/prisma.js';
import { authenticateToken, requireRole, validate } from '../middleware/index.js';
import { Logger } from '../config/logger.js';

const router = Router();

// Validation schemas
const createMetricValidation = [
  body('categoryId').isString().trim().notEmpty().withMessage('Category ID is required'),
  body('name').isString().trim().isLength({ min: 1, max: 255 }).withMessage('Metric name is required'),
  body('unit').optional().isString().trim().isLength({ max: 50 }),
  body('calculationMethod').optional().isString().trim().isLength({ max: 1000 }),
  body('targetType').optional().isString().trim().isLength({ max: 100 }),
  body('description').optional().isString().trim().isLength({ max: 1000 }),
  body('dataType').optional().isIn(['numeric', 'percentage', 'text', 'boolean']).withMessage('Invalid data type'),
  body('isRequired').optional().isBoolean(),
];

const updateMetricValidation = [
  body('name').optional().isString().trim().isLength({ min: 1, max: 255 }),
  body('unit').optional().isString().trim().isLength({ max: 50 }),
  body('calculationMethod').optional().isString().trim().isLength({ max: 1000 }),
  body('targetType').optional().isString().trim().isLength({ max: 100 }),
  body('description').optional().isString().trim().isLength({ max: 1000 }),
  body('dataType').optional().isIn(['numeric', 'percentage', 'text', 'boolean']),
  body('isRequired').optional().isBoolean(),
  body('isActive').optional().isBoolean(),
];

/**
 * @route   GET /esg-metrics
 * @desc    Get all ESG metrics
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const { 
      categoryId, 
      framework, 
      dataType, 
      isRequired, 
      includeInactive = false,
      page = 1, 
      limit = 10,
      search 
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (categoryId) where.categoryId = categoryId;
    if (framework) where.category = { framework };
    if (dataType) where.dataType = dataType;
    if (isRequired !== undefined) where.isRequired = isRequired === 'true';
    if (includeInactive !== 'true') {
      where.isActive = true;
    }
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const [metrics, total] = await Promise.all([
      prisma.esgMetric.findMany({
        where,
        skip,
        take: Number(limit),
        include: {
          category: {
            select: {
              id: true,
              name: true,
              description: true,
              framework: true,
            },
          },
          _count: {
            select: {
              esgDataPoints: true,
            },
          },
        },
        orderBy: [
          { category: { sortOrder: 'asc' } },
          { name: 'asc' },
        ],
      }),
      prisma.esgMetric.count({ where }),
    ]);

    res.json({
      success: true,
      data: metrics,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    Logger.error('Failed to fetch ESG metrics', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ESG metrics',
    });
  }
});

/**
 * @route   GET /esg-metrics/:id
 * @desc    Get ESG metric by ID
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const metric = await prisma.esgMetric.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
            framework: true,
            parent: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        _count: {
          select: {
            esgDataPoints: true,
          },
        },
      },
    });

    if (!metric) {
      return res.status(404).json({
        success: false,
        message: 'ESG metric not found',
      });
    }

    res.json({
      success: true,
      data: metric,
    });
  } catch (error) {
    Logger.error('Failed to fetch ESG metric', { error, metricId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ESG metric',
    });
  }
});

/**
 * @route   POST /esg-metrics
 * @desc    Create a new ESG metric
 * @access  Private (Admin)
 */
router.post('/', authenticateToken, requireRole(['admin']), validate(createMetricValidation), async (req, res) => {
  try {
    const { 
      categoryId, 
      name, 
      unit, 
      calculationMethod, 
      targetType, 
      description, 
      dataType, 
      isRequired 
    } = req.body;

    // Check if category exists
    const category = await prisma.esgCategory.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Category not found',
      });
    }

    // Check if metric with same name exists in the same category
    const existingMetric = await prisma.esgMetric.findFirst({
      where: {
        name,
        categoryId,
      },
    });

    if (existingMetric) {
      return res.status(400).json({
        success: false,
        message: 'Metric with this name already exists in this category',
      });
    }

    const metric = await prisma.esgMetric.create({
      data: {
        categoryId,
        name,
        unit,
        calculationMethod,
        targetType,
        description,
        dataType: dataType || 'numeric',
        isRequired: isRequired || false,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            framework: true,
          },
        },
      },
    });

    Logger.info('ESG metric created', { metricId: metric.id, name, categoryId, createdBy: req.user?.id });

    res.status(201).json({
      success: true,
      message: 'ESG metric created successfully',
      data: metric,
    });
  } catch (error) {
    Logger.error('Failed to create ESG metric', { error, data: req.body });
    res.status(500).json({
      success: false,
      message: 'Failed to create ESG metric',
    });
  }
});

/**
 * @route   PUT /esg-metrics/:id
 * @desc    Update ESG metric
 * @access  Private (Admin)
 */
router.put('/:id', authenticateToken, requireRole(['admin']), validate(updateMetricValidation), async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      name, 
      unit, 
      calculationMethod, 
      targetType, 
      description, 
      dataType, 
      isRequired, 
      isActive 
    } = req.body;

    // Check if metric exists
    const existingMetric = await prisma.esgMetric.findUnique({
      where: { id },
    });

    if (!existingMetric) {
      return res.status(404).json({
        success: false,
        message: 'ESG metric not found',
      });
    }

    // Check if metric with same name exists in the same category
    if (name) {
      const duplicateMetric = await prisma.esgMetric.findFirst({
        where: {
          name,
          categoryId: existingMetric.categoryId,
          id: { not: id },
        },
      });

      if (duplicateMetric) {
        return res.status(400).json({
          success: false,
          message: 'Metric with this name already exists in this category',
        });
      }
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (unit !== undefined) updateData.unit = unit;
    if (calculationMethod !== undefined) updateData.calculationMethod = calculationMethod;
    if (targetType !== undefined) updateData.targetType = targetType;
    if (description !== undefined) updateData.description = description;
    if (dataType !== undefined) updateData.dataType = dataType;
    if (isRequired !== undefined) updateData.isRequired = isRequired;
    if (isActive !== undefined) updateData.isActive = isActive;

    const metric = await prisma.esgMetric.update({
      where: { id },
      data: updateData,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            framework: true,
          },
        },
      },
    });

    Logger.info('ESG metric updated', { metricId: id, updatedBy: req.user?.id, updates: updateData });

    res.json({
      success: true,
      message: 'ESG metric updated successfully',
      data: metric,
    });
  } catch (error) {
    Logger.error('Failed to update ESG metric', { error, metricId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to update ESG metric',
    });
  }
});

/**
 * @route   DELETE /esg-metrics/:id
 * @desc    Delete ESG metric (admin only)
 * @access  Private (Admin)
 */
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if metric exists
    const metric = await prisma.esgMetric.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            esgDataPoints: true,
          },
        },
      },
    });

    if (!metric) {
      return res.status(404).json({
        success: false,
        message: 'ESG metric not found',
      });
    }

    // Check if metric has data points
    if (metric._count.esgDataPoints > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete metric with existing data points. Delete data points first.',
      });
    }

    await prisma.esgMetric.delete({
      where: { id },
    });

    Logger.info('ESG metric deleted', { metricId: id, deletedBy: req.user?.id });

    res.json({
      success: true,
      message: 'ESG metric deleted successfully',
    });
  } catch (error) {
    Logger.error('Failed to delete ESG metric', { error, metricId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to delete ESG metric',
    });
  }
});

/**
 * @route   GET /esg-metrics/:id/data-points
 * @desc    Get data points for a specific metric
 * @access  Public
 */
router.get('/:id/data-points', async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      orgId, 
      reportingPeriod, 
      facilityId, 
      page = 1, 
      limit = 10 
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { metricId: id };
    if (orgId) where.orgId = orgId;
    if (reportingPeriod) where.reportingPeriod = reportingPeriod;
    if (facilityId) where.facilityId = facilityId;

    const [dataPoints, total] = await Promise.all([
      prisma.esgDataPoint.findMany({
        where,
        skip,
        take: Number(limit),
        include: {
          organization: {
            select: {
              id: true,
              name: true,
            },
          },
          facility: {
            select: {
              id: true,
              name: true,
              type: true,
            },
          },
        },
        orderBy: { reportingPeriod: 'desc' },
      }),
      prisma.esgDataPoint.count({ where }),
    ]);

    res.json({
      success: true,
      data: dataPoints,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    Logger.error('Failed to fetch metric data points', { error, metricId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch metric data points',
    });
  }
});

/**
 * @route   GET /esg-metrics/framework/:framework
 * @desc    Get all metrics for a specific framework
 * @access  Public
 */
router.get('/framework/:framework', async (req, res) => {
  try {
    const { framework } = req.params;
    const { includeInactive = false } = req.query;

    const where: any = {
      category: {
        framework,
      },
    };
    
    if (includeInactive !== 'true') {
      where.isActive = true;
    }

    const metrics = await prisma.esgMetric.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
            sortOrder: true,
            parent: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: [
        { category: { sortOrder: 'asc' } },
        { name: 'asc' },
      ],
    });

    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    Logger.error('Failed to fetch framework metrics', { error, framework: req.params.framework });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch framework metrics',
    });
  }
});

/**
 * @route   POST /esg-metrics/bulk
 * @desc    Create multiple ESG metrics at once
 * @access  Private (Admin)
 */
router.post('/bulk', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { metrics } = req.body;

    if (!Array.isArray(metrics) || metrics.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Metrics array is required and must not be empty',
      });
    }

    // Validate each metric
    for (const metric of metrics) {
      if (!metric.categoryId || !metric.name) {
        return res.status(400).json({
          success: false,
          message: 'Each metric must have categoryId and name',
        });
      }

      // Check if category exists
      const category = await prisma.esgCategory.findUnique({
        where: { id: metric.categoryId },
      });

      if (!category) {
        return res.status(400).json({
          success: false,
          message: `Category not found: ${metric.categoryId}`,
        });
      }
    }

    // Create metrics in transaction
    const createdMetrics = await prisma.$transaction(
      metrics.map(metric => 
        prisma.esgMetric.create({
          data: {
            categoryId: metric.categoryId,
            name: metric.name,
            unit: metric.unit,
            calculationMethod: metric.calculationMethod,
            targetType: metric.targetType,
            description: metric.description,
            dataType: metric.dataType || 'numeric',
            isRequired: metric.isRequired || false,
          },
        })
      )
    );

    Logger.info('Bulk ESG metrics created', { count: createdMetrics.length, createdBy: req.user?.id });

    res.status(201).json({
      success: true,
      message: `${createdMetrics.length} metrics created successfully`,
      data: createdMetrics,
    });
  } catch (error) {
    Logger.error('Failed to create bulk ESG metrics', { error, data: req.body });
    res.status(500).json({
      success: false,
      message: 'Failed to create bulk ESG metrics',
    });
  }
});

export default router;



