import { Router } from 'express';
import { body } from 'express-validator';
import bcrypt from 'bcryptjs';
import { prisma } from '../db/prisma.js';
import { authenticateToken, requireRole, requireOrgAccess, validate } from '../middleware/index.js';
import { Logger } from '../config/logger.js';
import env from '../config/env.js';

const router = Router();

// Validation schemas
const createUserValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must be at least 8 characters with uppercase, lowercase, and number'),
  body('firstName').optional().isString().trim().isLength({ min: 1, max: 100 }),
  body('lastName').optional().isString().trim().isLength({ min: 1, max: 100 }),
  body('role').isIn(['admin', 'user', 'viewer']).withMessage('Invalid role'),
  body('orgId').isString().trim().notEmpty().withMessage('Organization ID is required'),
];

const updateUserValidation = [
  body('firstName').optional().isString().trim().isLength({ min: 1, max: 100 }),
  body('lastName').optional().isString().trim().isLength({ min: 1, max: 100 }),
  body('role').optional().isIn(['admin', 'user', 'viewer']).withMessage('Invalid role'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('New password must be at least 8 characters with uppercase, lowercase, and number'),
];

/**
 * @route   GET /users
 * @desc    Get all users (admin only)
 * @access  Private (Admin)
 */
router.get('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role, orgId, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (search) {
      where.OR = [
        { email: { contains: search as string, mode: 'insensitive' } },
        { firstName: { contains: search as string, mode: 'insensitive' } },
        { lastName: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    if (role) where.role = role;
    if (orgId) where.orgId = orgId;
    if (status) where.isActive = status === 'active';

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: Number(limit),
        include: {
          organization: {
            select: {
              id: true,
              name: true,
              industry: true,
            },
          },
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
    Logger.error('Failed to fetch users', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
    });
  }
});

/**
 * @route   GET /users/:id
 * @desc    Get user by ID
 * @access  Private (Admin or same user)
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user can access this user data
    if (req.user?.role !== 'admin' && req.user?.id !== id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            industry: true,
            size: true,
            country: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Remove sensitive information
    const { password, ...userData } = user;

    res.json({
      success: true,
      data: userData,
    });
  } catch (error) {
    Logger.error('Failed to fetch user', { error, userId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
    });
  }
});

/**
 * @route   POST /users
 * @desc    Create a new user
 * @access  Private (Admin or Org Admin)
 */
router.post('/', authenticateToken, requireRole(['admin']), validate(createUserValidation), async (req, res) => {
  try {
    const { email, password, firstName, lastName, role, orgId } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, env.BCRYPT_ROUNDS);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role,
        orgId,
        permissions: getDefaultPermissions(role),
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    Logger.info('User created', { userId: user.id, email, createdBy: req.user?.id });

    // Remove password from response
    const { password: _, ...userData } = user;

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: userData,
    });
  } catch (error) {
    Logger.error('Failed to create user', { error, data: req.body });
    res.status(500).json({
      success: false,
      message: 'Failed to create user',
    });
  }
});

/**
 * @route   PUT /users/:id
 * @desc    Update user
 * @access  Private (Admin or same user)
 */
router.put('/:id', authenticateToken, validate(updateUserValidation), async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, role, isActive } = req.body;

    // Check if user can update this user
    if (req.user?.role !== 'admin' && req.user?.id !== id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    // Only admins can change roles
    if (role && req.user?.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can change user roles',
      });
    }

    // Only admins can deactivate users
    if (isActive === false && req.user?.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can deactivate users',
      });
    }

    const updateData: any = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      include: {
        organization: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    Logger.info('User updated', { userId: id, updatedBy: req.user?.id, updates: updateData });

    // Remove password from response
    const { password, ...userData } = user;

    res.json({
      success: true,
      message: 'User updated successfully',
      data: userData,
    });
  } catch (error) {
    Logger.error('Failed to update user', { error, userId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
    });
  }
});

/**
 * @route   DELETE /users/:id
 * @desc    Delete user (admin only)
 * @access  Private (Admin)
 */
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check if user has any associated data
    const userData = await prisma.user.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            esgDataPoints: true,
          },
        },
      },
    });

    if (userData?._count.esgDataPoints > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete user with associated data. Consider deactivating instead.',
      });
    }

    await prisma.user.delete({
      where: { id },
    });

    Logger.info('User deleted', { userId: id, deletedBy: req.user?.id });

    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    Logger.error('Failed to delete user', { error, userId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
    });
  }
});

/**
 * @route   POST /users/:id/change-password
 * @desc    Change user password
 * @access  Private (Same user or admin)
 */
router.post('/:id/change-password', authenticateToken, validate(changePasswordValidation), async (req, res) => {
  try {
    const { id } = req.params;
    const { currentPassword, newPassword } = req.body;

    // Check if user can change this password
    if (req.user?.role !== 'admin' && req.user?.id !== id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Verify current password (skip for admin)
    if (req.user?.role !== 'admin') {
      const isValidPassword = await bcrypt.compare(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect',
        });
      }
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, env.BCRYPT_ROUNDS);

    // Update password
    await prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });

    Logger.info('User password changed', { userId: id, changedBy: req.user?.id });

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    Logger.error('Failed to change password', { error, userId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
    });
  }
});

/**
 * @route   POST /users/:id/deactivate
 * @desc    Deactivate user (admin only)
 * @access  Private (Admin)
 */
router.post('/:id/deactivate', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.update({
      where: { id },
      data: { isActive: false },
    });

    Logger.info('User deactivated', { userId: id, deactivatedBy: req.user?.id });

    res.json({
      success: true,
      message: 'User deactivated successfully',
      data: { id: user.id, isActive: user.isActive },
    });
  } catch (error) {
    Logger.error('Failed to deactivate user', { error, userId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to deactivate user',
    });
  }
});

/**
 * @route   POST /users/:id/activate
 * @desc    Activate user (admin only)
 * @access  Private (Admin)
 */
router.post('/:id/activate', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.update({
      where: { id },
      data: { isActive: true },
    });

    Logger.info('User activated', { userId: id, activatedBy: req.user?.id });

    res.json({
      success: true,
      message: 'User activated successfully',
      data: { id: user.id, isActive: user.isActive },
    });
  } catch (error) {
    Logger.error('Failed to activate user', { error, userId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to activate user',
    });
  }
});

/**
 * @route   GET /users/:id/permissions
 * @desc    Get user permissions
 * @access  Private (Same user or admin)
 */
router.get('/:id/permissions', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user can access this user's permissions
    if (req.user?.role !== 'admin' && req.user?.id !== id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        role: true,
        permissions: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: {
        role: user.role,
        permissions: user.permissions,
      },
    });
  } catch (error) {
    Logger.error('Failed to fetch user permissions', { error, userId: req.params.id });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user permissions',
    });
  }
});

// Helper function to get default permissions based on role
function getDefaultPermissions(role: string) {
  switch (role) {
    case 'admin':
      return {
        canManageUsers: true,
        canManageData: true,
        canGenerateReports: true,
        canManageSettings: true,
        canViewAnalytics: true,
        canExportData: true,
      };
    case 'user':
      return {
        canManageUsers: false,
        canManageData: true,
        canGenerateReports: true,
        canManageSettings: false,
        canViewAnalytics: true,
        canExportData: true,
      };
    case 'viewer':
      return {
        canManageUsers: false,
        canManageData: false,
        canGenerateReports: false,
        canManageSettings: false,
        canViewAnalytics: true,
        canExportData: false,
      };
    default:
      return {
        canManageUsers: false,
        canManageData: false,
        canGenerateReports: false,
        canManageSettings: false,
        canViewAnalytics: false,
        canExportData: false,
      };
  }
}

export default router;


