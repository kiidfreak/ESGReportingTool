import { Router } from 'express';
import { body } from 'express-validator';
import authService from '../services/authService.js';
import { validate, commonValidations } from '../middleware/index.js';
import { Logger } from '../config/logger.js';

const router = Router();

// Validation schemas
const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must be at least 8 characters with uppercase, lowercase, and number'),
  body('firstName').optional().isString().trim().isLength({ min: 1, max: 100 }),
  body('lastName').optional().isString().trim().isLength({ min: 1, max: 100 }),
  body('organizationName').isString().trim().isLength({ min: 1, max: 255 }),
  body('industry').optional().isString().trim().isLength({ max: 100 }),
  body('size').optional().isString().trim().isLength({ max: 50 }),
  body('country').optional().isString().trim().isLength({ max: 100 }),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must be at least 8 characters with uppercase, lowercase, and number'),
];

const resetPasswordValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
];

const confirmResetValidation = [
  body('resetToken').notEmpty().withMessage('Reset token is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must be at least 8 characters with uppercase, lowercase, and number'),
];

const refreshTokenValidation = [
  body('refreshToken').notEmpty().withMessage('Refresh token is required'),
];

/**
 * @route   POST /auth/register
 * @desc    Register a new user and organization
 * @access  Public
 */
router.post('/register', validate(registerValidation), async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);
    
    Logger.info('User registration successful', {
      email: req.body.email,
      organizationName: req.body.organizationName,
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result,
    });
  } catch (error: any) {
    Logger.error('User registration failed', { error: error.message, email: req.body.email });
    
    res.status(400).json({
      success: false,
      message: error.message || 'Registration failed',
    });
  }
});

/**
 * @route   POST /auth/login
 * @desc    Authenticate user and return JWT token
 * @access  Public
 */
router.post('/login', validate(loginValidation), async (req, res) => {
  try {
    const result = await authService.loginUser(req.body);
    
    Logger.info('User login successful', { email: req.body.email });

    res.json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error: any) {
    Logger.error('User login failed', { error: error.message, email: req.body.email });
    
    res.status(401).json({
      success: false,
      message: error.message || 'Invalid credentials',
    });
  }
});

/**
 * @route   POST /auth/logout
 * @desc    Logout user and invalidate refresh token
 * @access  Private
 */
router.post('/logout', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token) {
      const decoded = authService.verifyToken(token);
      await authService.logout(decoded.userId);
      
      Logger.info('User logout successful', { userId: decoded.userId });
    }

    res.json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error: any) {
    Logger.error('User logout failed', { error: error.message });
    
    res.status(400).json({
      success: false,
      message: error.message || 'Logout failed',
    });
  }
});

/**
 * @route   POST /auth/refresh
 * @desc    Refresh access token using refresh token
 * @access  Public
 */
router.post('/refresh', validate(refreshTokenValidation), async (req, res) => {
  try {
    const result = await authService.refreshToken(req.body.refreshToken);
    
    Logger.info('Token refresh successful');

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: result,
    });
  } catch (error: any) {
    Logger.error('Token refresh failed', { error: error.message });
    
    res.status(401).json({
      success: false,
      message: error.message || 'Token refresh failed',
    });
  }
});

/**
 * @route   POST /auth/change-password
 * @desc    Change user password
 * @access  Private
 */
router.post('/change-password', validate(changePasswordValidation), async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required',
      });
    }

    const decoded = authService.verifyToken(token);
    await authService.changePassword(
      decoded.userId,
      req.body.currentPassword,
      req.body.newPassword
    );
    
    Logger.info('Password change successful', { userId: decoded.userId });

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error: any) {
    Logger.error('Password change failed', { error: error.message });
    
    res.status(400).json({
      success: false,
      message: error.message || 'Password change failed',
    });
  }
});

/**
 * @route   POST /auth/reset-password
 * @desc    Request password reset
 * @access  Public
 */
router.post('/reset-password', validate(resetPasswordValidation), async (req, res) => {
  try {
    const resetToken = await authService.resetPassword(req.body.email);
    
    Logger.info('Password reset requested', { email: req.body.email });

    // In production, send email with reset token
    // For development, return the token
    res.json({
      success: true,
      message: 'Password reset email sent',
      data: {
        resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined,
      },
    });
  } catch (error: any) {
    Logger.error('Password reset request failed', { error: error.message, email: req.body.email });
    
    res.status(400).json({
      success: false,
      message: error.message || 'Password reset failed',
    });
  }
});

/**
 * @route   POST /auth/confirm-reset
 * @desc    Confirm password reset with token
 * @access  Public
 */
router.post('/confirm-reset', validate(confirmResetValidation), async (req, res) => {
  try {
    await authService.confirmPasswordReset(req.body.resetToken, req.body.newPassword);
    
    Logger.info('Password reset confirmed');

    res.json({
      success: true,
      message: 'Password reset successful',
    });
  } catch (error: any) {
    Logger.error('Password reset confirmation failed', { error: error.message });
    
    res.status(400).json({
      success: false,
      message: error.message || 'Password reset confirmation failed',
    });
  }
});

/**
 * @route   GET /auth/me
 * @desc    Get current user information
 * @access  Private
 */
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required',
      });
    }

    const decoded = authService.verifyToken(token);
    const permissions = await authService.getUserPermissions(decoded.userId);
    
    res.json({
      success: true,
      data: {
        user: {
          id: decoded.userId,
          email: decoded.email,
          orgId: decoded.orgId,
          role: decoded.role,
        },
        permissions,
      },
    });
  } catch (error: any) {
    Logger.error('Get user info failed', { error: error.message });
    
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to get user info',
    });
  }
});

/**
 * @route   POST /auth/verify-token
 * @desc    Verify JWT token validity
 * @access  Public
 */
router.post('/verify-token', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token is required',
      });
    }

    const decoded = authService.verifyToken(token);
    
    res.json({
      success: true,
      message: 'Token is valid',
      data: {
        user: {
          id: decoded.userId,
          email: decoded.email,
          orgId: decoded.orgId,
          role: decoded.role,
        },
        expiresAt: new Date(decoded.exp * 1000),
      },
    });
  } catch (error: any) {
    Logger.error('Token verification failed', { error: error.message });
    
    res.status(401).json({
      success: false,
      message: 'Token is invalid or expired',
    });
  }
});

export default router;
