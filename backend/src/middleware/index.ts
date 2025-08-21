import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import { body, validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import env from '../config/env.js';
import { stream } from '../config/logger.js';
import { prisma } from '../db/prisma.js';

// Types
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    orgId: string;
    role: string;
    permissions: any;
  };
}

// CORS Configuration
export const corsOptions = {
  origin: env.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
    'X-API-Key',
  ],
};

// Rate Limiting
export const rateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT.WINDOW_MS,
  max: env.RATE_LIMIT.MAX_REQUESTS,
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Using in-memory store for now, can be enhanced with Redis later
});

// Authentication Middleware
export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({ error: 'Access token required' });
      return;
    }

    const decoded = jwt.verify(token, env.JWT.SECRET) as any;
    
    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { organization: true },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Invalid or inactive user' });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      orgId: user.orgId,
      role: user.role,
      permissions: user.permissions,
    };

    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid token' });
  }
};

// Role-based Access Control
export const requireRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }

    next();
  };
};

// Organization Access Control
export const requireOrgAccess = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const orgId = req.params.orgId || req.body.orgId || req.query.orgId;
    
    if (orgId && orgId !== req.user.orgId) {
      res.status(403).json({ error: 'Access denied to this organization' });
      return;
    }

    next();
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Validation Middleware
export const validate = (validations: any[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    res.status(400).json({
      error: 'Validation failed',
      details: errors.array(),
    });
  };
};

// Common validation rules
export const commonValidations = {
  id: body('id').isString().trim().notEmpty(),
  email: body('email').isEmail().normalizeEmail(),
  password: body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  name: body('name').isString().trim().isLength({ min: 1, max: 255 }),
  description: body('description').optional().isString().trim(),
  orgId: body('orgId').isString().trim().notEmpty(),
  role: body('role').isIn(['admin', 'user', 'viewer']),
};

// Error Handling Middleware
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', error);

  if (error.name === 'ValidationError') {
    res.status(400).json({
      error: 'Validation Error',
      message: error.message,
    });
    return;
  }

  if (error.name === 'UnauthorizedError') {
    res.status(401).json({
      error: 'Unauthorized',
      message: error.message,
    });
    return;
  }

  if (error.name === 'ForbiddenError') {
    res.status(403).json({
      error: 'Forbidden',
      message: error.message,
    });
    return;
  }

  if (error.name === 'NotFoundError') {
    res.status(404).json({
      error: 'Not Found',
      message: error.message,
    });
    return;
  }

  res.status(500).json({
    error: 'Internal Server Error',
    message: env.NODE_ENV === 'development' ? error.message : 'Something went wrong',
  });
};

// Request Logging Middleware
export const requestLogger = morgan('combined', { stream });

// Response Time Middleware
export const responseTime = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
  });
  
  next();
};

// Security Headers Middleware
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
});

// Compression Middleware
export const compressionMiddleware = compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
  level: 6,
});

// API Key Middleware
export const requireApiKey = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey) {
    res.status(401).json({ error: 'API key required' });
    return;
  }

  try {
    // Validate API key against database or environment
    const isValid = await validateApiKey(apiKey as string);
    
    if (!isValid) {
      res.status(401).json({ error: 'Invalid API key' });
      return;
    }

    next();
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// API Key validation function
async function validateApiKey(apiKey: string): Promise<boolean> {
  // This would typically check against a database or environment variable
  // For now, we'll use a simple check
  return apiKey === process.env.API_KEY;
}

// Request Size Limiter
export const requestSizeLimit = (req: Request, res: Response, next: NextFunction): void => {
  const contentLength = parseInt(req.headers['content-length'] || '0');
  
  if (contentLength > env.UPLOAD.MAX_FILE_SIZE) {
    res.status(413).json({ error: 'Request entity too large' });
    return;
  }
  
  next();
};

// Cache Control Middleware
export const cacheControl = (maxAge: number = 3600) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    res.set('Cache-Control', `public, max-age=${maxAge}`);
    next();
  };
};

// No Cache Middleware
export const noCache = (req: Request, res: Response, next: NextFunction): void => {
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
};

// Export all middleware
export default {
  cors: cors(corsOptions),
  helmet: securityHeaders,
  compression: compressionMiddleware,
  rateLimit: rateLimiter,
  morgan: requestLogger,
  responseTime,
  authenticateToken,
  requireRole,
  requireOrgAccess,
  validate,
  commonValidations,
  errorHandler,
  requireApiKey,
  requestSizeLimit,
  cacheControl,
  noCache,
};
