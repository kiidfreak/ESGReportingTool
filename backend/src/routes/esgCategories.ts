import { Router } from 'express';
import { body } from 'express-validator';
import { prisma } from '../db/prisma.js';
import { authenticateToken, requireRole, validate } from '../middleware/index.js';
import { Logger } from '../config/logger.js';

const router = Router();

// Validation schemas
const createCategoryValidation = [
  body('name').isString().trim().isLength({ min: 1, max: 255 }).withMessage('Category name is required'),
  body('description').optional().isString().trim().isLength({ max: 1000 }),
  body('framework').optional().isString().trim().isLength({ max: 100 }),
  body('parentId').optional().isString().trim(),
  body('sortOrder').optional().isInt({ min: 0 }),
];

const updateCategoryValidation = [
  body('name').optional().isString().trim().isLength({ min: 1, max: 255 }),
  body('description').optional().isString().trim().isLength({ max: 1000 }),
  body('framework').optional().isString().trim().isLength({ max: 100 }),
  body('parentId').optional().isString().trim(),
  body('sortOrder').optional().isInt({ min: 0 }),
  body('isActive').optional().isBoolean(),
];

/**
 * @route   GET /esg-categories
 * @desc    Get all ESG categories
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const { framework, parentId, includeInactive = false } = req.query;

    const where: any = {};
    if (framework) where.framework = framework;
    if (parentId === 'null' || parentId === '') {
      where.parentId = null;
    } else if (parentId) {
      where.parentId = parentId;
    }
    if (includeInactive !== 'true') {
      where.isActive = true;
    }

    const categories = await prisma.esgCategory.findMany({
      where,
      include: {
        _count: {
          select: {
            children: true,
            metrics: true,
          },
        },
        parent: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: [
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
    });

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    Logger.error('Failed to fetch ESG categories', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ESG categories',
    });
  }
});

/**
 * @route   GET /esg-categories/tree
 * @desc    Get ESG categories as a hierarchical tree
 * @access  Public
 */
router.get('/tree', async (req, res) => {
  try {
    const { framework, includeInactive = false } = req.query;

    const where: any = {};
    if (framework) where.framework = framework;
    if (includeInactive !== 'true') {
      where.isActive = true;
    }

    const categories = await prisma.esgCategory.findMany({
      where,
      include: {
        _count: {
          select: {
            children: true,
            metrics: true,
          },
        },
      },
      orderBy: [
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
    });

    // Build hierarchical tree
    const buildTree = (items: any[], parentId: string | null = null): any[] => {
      return items
        .filter(item => item.parentId === parentId)
        .map(item => ({
          ...item,
          children: buildTree(items, item.id),
        }));
    };

    const tree = buildTree(categories);

    res.json({
      success: true,
      data: tree,
    });
  } catch (error) {
    Logger.error('Failed to fetch ESG categories tree', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ESG categories tree',
    });
  }
});

/**
 * @route   GET /esg-categories/:id
 * @desc    Get ESG category by ID
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const category = await prisma.esgCategory.findUnique({
      where: { id },
      include: {
        parent: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        children: {
          select: {
            id: true,
            name: true,
            description: true,
            sortOrder: true,
            isActive: true,
            _count: {
              select: {
                children: true,
                metrics: true,
              },
            },
          },
          orderBy: [
            { sortOrder: 'asc' },
            { name: 'asc' },
          ],
        },
        metrics: {
          select: {
            id: true,
            name: true,
            unit: true,
            description: true,
            isRequired: true,
            isActive: true,
          },
          orderBy: { name: 'asc' },
        },
        _count: {
          select: {
            children: true,
            metrics: true,
          },
        },
      },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'ESG category not found',
      });
    }

    res.json({
      success: true,
      data: category,
    });
  } catch (error) {
    Logger.error('Failed to fetch ESG category', { error, categoryId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ESG category',
    });
  }
});

/**
 * @route   POST /esg-categories
 * @desc    Create a new ESG category
 * @access  Private (Admin)
 */
router.post('/', authenticateToken, requireRole(['admin']), validate(createCategoryValidation), async (req, res) => {
  try {
    const { name, description, framework, parentId, sortOrder } = req.body;

    // Check if parent category exists
    if (parentId) {
      const parentCategory = await prisma.esgCategory.findUnique({
        where: { id: parentId },
      });

      if (!parentCategory) {
        return res.status(400).json({
          success: false,
          message: 'Parent category not found',
        });
      }
    }

    // Check if category with same name exists at the same level
    const existingCategory = await prisma.esgCategory.findFirst({
      where: {
        name,
        parentId: parentId || null,
        framework: framework || null,
      },
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists at the same level',
      });
    }

    const category = await prisma.esgCategory.create({
      data: {
        name,
        description,
        framework,
        parentId,
        sortOrder: sortOrder || 0,
      },
      include: {
        parent: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    Logger.info('ESG category created', { categoryId: category.id, name, createdBy: req.user?.id });

    res.status(201).json({
      success: true,
      message: 'ESG category created successfully',
      data: category,
    });
  } catch (error) {
    Logger.error('Failed to create ESG category', { error, data: req.body });
    res.status(500).json({
      success: false,
      message: 'Failed to create ESG category',
    });
  }
});

/**
 * @route   PUT /esg-categories/:id
 * @desc    Update ESG category
 * @access  Private (Admin)
 */
router.put('/:id', authenticateToken, requireRole(['admin']), validate(updateCategoryValidation), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, framework, parentId, sortOrder, isActive } = req.body;

    // Check if category exists
    const existingCategory = await prisma.esgCategory.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'ESG category not found',
      });
    }

    // Check if parent category exists
    if (parentId) {
      const parentCategory = await prisma.esgCategory.findUnique({
        where: { id: parentId },
      });

      if (!parentCategory) {
        return res.status(400).json({
          success: false,
          message: 'Parent category not found',
        });
      }

      // Prevent circular references
      if (parentId === id) {
        return res.status(400).json({
          success: false,
          message: 'Category cannot be its own parent',
        });
      }

      // Check if moving to a descendant (which would create a cycle)
      const descendants = await getDescendants(id);
      if (descendants.includes(parentId)) {
        return res.status(400).json({
          success: false,
          message: 'Cannot move category to a descendant',
        });
      }
    }

    // Check if category with same name exists at the same level
    if (name) {
      const duplicateCategory = await prisma.esgCategory.findFirst({
        where: {
          name,
          parentId: parentId || null,
          framework: framework || null,
          id: { not: id },
        },
      });

      if (duplicateCategory) {
        return res.status(400).json({
          success: false,
          message: 'Category with this name already exists at the same level',
        });
      }
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (framework !== undefined) updateData.framework = framework;
    if (parentId !== undefined) updateData.parentId = parentId;
    if (sortOrder !== undefined) updateData.sortOrder = sortOrder;
    if (isActive !== undefined) updateData.isActive = isActive;

    const category = await prisma.esgCategory.update({
      where: { id },
      data: updateData,
      include: {
        parent: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    Logger.info('ESG category updated', { categoryId: id, updatedBy: req.user?.id, updates: updateData });

    res.json({
      success: true,
      message: 'ESG category updated successfully',
      data: category,
    });
  } catch (error) {
    Logger.error('Failed to update ESG category', { error, categoryId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to update ESG category',
    });
  }
});

/**
 * @route   DELETE /esg-categories/:id
 * @desc    Delete ESG category (admin only)
 * @access  Private (Admin)
 */
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category exists
    const category = await prisma.esgCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            children: true,
            metrics: true,
          },
        },
      },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'ESG category not found',
      });
    }

    // Check if category has children or metrics
    if (category._count.children > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete category with subcategories. Delete subcategories first.',
      });
    }

    if (category._count.metrics > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete category with metrics. Delete metrics first.',
      });
    }

    await prisma.esgCategory.delete({
      where: { id },
    });

    Logger.info('ESG category deleted', { categoryId: id, deletedBy: req.user?.id });

    res.json({
      success: true,
      message: 'ESG category deleted successfully',
    });
  } catch (error) {
    Logger.error('Failed to delete ESG category', { error, categoryId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to delete ESG category',
    });
  }
});

/**
 * @route   GET /esg-categories/:id/metrics
 * @desc    Get metrics for a specific category
 * @access  Public
 */
router.get('/:id/metrics', async (req, res) => {
  try {
    const { id } = req.params;
    const { includeInactive = false } = req.query;

    const where: any = { categoryId: id };
    if (includeInactive !== 'true') {
      where.isActive = true;
    }

    const metrics = await prisma.esgMetric.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    Logger.error('Failed to fetch category metrics', { error, categoryId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch category metrics',
    });
  }
});

/**
 * @route   POST /esg-categories/:id/reorder
 * @desc    Reorder categories at the same level
 * @access  Private (Admin)
 */
router.post('/:id/reorder', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { newOrder } = req.body;

    if (!Array.isArray(newOrder)) {
      return res.status(400).json({
        success: false,
        message: 'New order must be an array of category IDs',
      });
    }

    // Get the category to reorder
    const category = await prisma.esgCategory.findUnique({
      where: { id },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'ESG category not found',
      });
    }

    // Update sort orders for all categories at the same level
    const updates = newOrder.map((categoryId: string, index: number) => 
      prisma.esgCategory.update({
        where: { id: categoryId },
        data: { sortOrder: index },
      })
    );

    await prisma.$transaction(updates);

    Logger.info('ESG categories reordered', { categoryId: id, newOrder, updatedBy: req.user?.id });

    res.json({
      success: true,
      message: 'Categories reordered successfully',
    });
  } catch (error) {
    Logger.error('Failed to reorder categories', { error, categoryId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to reorder categories',
    });
  }
});

// Helper function to get all descendants of a category
async function getDescendants(categoryId: string): Promise<string[]> {
  const descendants: string[] = [];
  
  const children = await prisma.esgCategory.findMany({
    where: { parentId: categoryId },
    select: { id: true },
  });

  for (const child of children) {
    descendants.push(child.id);
    const childDescendants = await getDescendants(child.id);
    descendants.push(...childDescendants);
  }

  return descendants;
}

export default router;



