import { Router } from 'express';
import { body } from 'express-validator';
import { prisma } from '../db/prisma.js';
import { authenticateToken, requireRole, requireOrgAccess, validate } from '../middleware/index.js';
import { Logger } from '../config/logger.js';

const router = Router();

// Validation schemas
const createOrgValidation = [
  body('name').isString().trim().isLength({ min: 1, max: 255 }).withMessage('Organization name is required'),
  body('industry').optional().isString().trim().isLength({ max: 100 }),
  body('size').optional().isString().trim().isLength({ max: 50 }),
  body('country').optional().isString().trim().isLength({ max: 100 }),
];

const updateOrgValidation = [
  body('name').optional().isString().trim().isLength({ min: 1, max: 255 }),
  body('industry').optional().isString().trim().isLength({ max: 100 }),
  body('size').optional().isString().trim().isLength({ max: 50 }),
  body('country').optional().isString().trim().isLength({ max: 100 }),
];

/**
 * @route   GET /organizations
 * @desc    Get all organizations (admin only)
 * @access  Private (Admin)
 */
router.get('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = search ? {
      OR: [
        { name: { contains: search as string, mode: 'insensitive' } },
        { industry: { contains: search as string, mode: 'insensitive' } },
        { country: { contains: search as string, mode: 'insensitive' } },
      ],
    } : {};

    const [organizations, total] = await Promise.all([
      prisma.organization.findMany({
        where,
        skip,
        take: Number(limit),
        include: {
          _count: {
            select: {
              users: true,
              facilities: true,
              reports: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.organization.count({ where }),
    ]);

    res.json({
      success: true,
      data: organizations,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    Logger.error('Failed to fetch organizations', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organizations',
    });
  }
});

/**
 * @route   GET /organizations/:id
 * @desc    Get organization by ID
 * @access  Private (Admin or Org Member)
 */
router.get('/:id', authenticateToken, requireOrgAccess, async (req, res) => {
  try {
    const { id } = req.params;

    const organization = await prisma.organization.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            isActive: true,
            lastLogin: true,
            createdAt: true,
          },
        },
        facilities: {
          select: {
            id: true,
            name: true,
            type: true,
            location: true,
            isActive: true,
          },
        },
        _count: {
          select: {
            users: true,
            facilities: true,
            reports: true,
            esgDataPoints: true,
          },
        },
      },
    });

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    res.json({
      success: true,
      data: organization,
    });
  } catch (error) {
    Logger.error('Failed to fetch organization', { error, orgId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organization',
    });
  }
});

/**
 * @route   POST /organizations
 * @desc    Create a new organization
 * @access  Private (Admin)
 */
router.post('/', authenticateToken, requireRole(['admin']), validate(createOrgValidation), async (req, res) => {
  try {
    const { name, industry, size, country } = req.body;

    const organization = await prisma.organization.create({
      data: {
        name,
        industry,
        size,
        country,
      },
    });

    Logger.info('Organization created', { orgId: organization.id, name });

    res.status(201).json({
      success: true,
      message: 'Organization created successfully',
      data: organization,
    });
  } catch (error) {
    Logger.error('Failed to create organization', { error, data: req.body });
    res.status(500).json({
      success: false,
      message: 'Failed to create organization',
    });
  }
});

/**
 * @route   PUT /organizations/:id
 * @desc    Update organization
 * @access  Private (Admin or Org Admin)
 */
router.put('/:id', authenticateToken, requireOrgAccess, validate(updateOrgValidation), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, industry, size, country } = req.body;

    // Check if user is admin or organization admin
    if (req.user?.role !== 'admin' && req.user?.orgId !== id) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions to update this organization',
      });
    }

    const organization = await prisma.organization.update({
      where: { id },
      data: {
        name,
        industry,
        size,
        country,
      },
    });

    Logger.info('Organization updated', { orgId: id, updatedBy: req.user?.id });

    res.json({
      success: true,
      message: 'Organization updated successfully',
      data: organization,
    });
  } catch (error) {
    Logger.error('Failed to update organization', { error, orgId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to update organization',
    });
  }
});

/**
 * @route   DELETE /organizations/:id
 * @desc    Delete organization (admin only)
 * @access  Private (Admin)
 */
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if organization has users or data
    const orgData = await prisma.organization.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            facilities: true,
            reports: true,
            esgDataPoints: true,
          },
        },
      },
    });

    if (!orgData) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    if (orgData._count.users > 0 || orgData._count.reports > 0 || orgData._count.esgDataPoints > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete organization with existing users, reports, or data',
      });
    }

    await prisma.organization.delete({
      where: { id },
    });

    Logger.info('Organization deleted', { orgId: id, deletedBy: req.user?.id });

    res.json({
      success: true,
      message: 'Organization deleted successfully',
    });
  } catch (error) {
    Logger.error('Failed to delete organization', { error, orgId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to delete organization',
    });
  }
});

/**
 * @route   GET /organizations/:id/users
 * @desc    Get organization users
 * @access  Private (Admin or Org Member)
 */
router.get('/:id/users', authenticateToken, requireOrgAccess, async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, role, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { orgId: id };
    if (role) where.role = role;
    if (status) where.isActive = status === 'active';

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: Number(limit),
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
          lastLogin: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    Logger.error('Failed to fetch organization users', { error, orgId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organization users',
    });
  }
});

/**
 * @route   GET /organizations/:id/facilities
 * @desc    Get organization facilities
 * @access  Private (Admin or Org Member)
 */
router.get('/:id/facilities', authenticateToken, requireOrgAccess, async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, type, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { orgId: id };
    if (type) where.type = type;
    if (status) where.isActive = status === 'active';

    const [facilities, total] = await Promise.all([
      prisma.facility.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.facility.count({ where }),
    ]);

    res.json({
      success: true,
      data: facilities,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    Logger.error('Failed to fetch organization facilities', { error, orgId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organization facilities',
    });
  }
});

/**
 * @route   GET /organizations/:id/stats
 * @desc    Get organization statistics
 * @access  Private (Admin or Org Member)
 */
router.get('/:id/stats', authenticateToken, requireOrgAccess, async (req, res) => {
  try {
    const { id } = req.params;

    const stats = await prisma.organization.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            facilities: true,
            reports: true,
            esgDataPoints: true,
            dataSources: true,
          },
        },
        users: {
          select: {
            role: true,
            isActive: true,
            lastLogin: true,
          },
        },
        reports: {
          select: {
            status: true,
            createdAt: true,
          },
        },
      },
    });

    if (!stats) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    // Calculate additional statistics
    const activeUsers = stats.users.filter(u => u.isActive).length;
    const recentLogins = stats.users.filter(u => 
      u.lastLogin && u.lastLogin > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    ).length;
    
    const reportStatuses = stats.reports.reduce((acc, report) => {
      acc[report.status] = (acc[report.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const enhancedStats = {
      ...stats._count,
      activeUsers,
      recentLogins,
      reportStatuses,
      userRoles: stats.users.reduce((acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
    };

    res.json({
      success: true,
      data: enhancedStats,
    });
  } catch (error) {
    Logger.error('Failed to fetch organization stats', { error, orgId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organization statistics',
    });
  }
});

export default router;


