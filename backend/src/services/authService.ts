import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../db/prisma.js';
// import { getRedisService } from '../config/redis.js';
import env from '../config/env.js';
import { Logger } from '../config/logger.js';

// Types
export interface UserRegistrationData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  organizationName: string;
  industry?: string;
  size?: string;
  country?: string;
}

export interface UserLoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: string;
    orgId: string;
    organization: {
      name: string;
      industry?: string;
      size?: string;
      country?: string;
    };
  };
  token: string;
  refreshToken: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  orgId: string;
  role: string;
  iat: number;
  exp: number;
}

// Authentication Service Class
export class AuthService {
  private redis: any;

  constructor() {
    this.initializeRedis();
  }

  private async initializeRedis() {
    try {
      // this.redis = await getRedisService();
    } catch (error) {
      Logger.error('Failed to initialize Redis for auth service', { error });
    }
  }

  // User Registration
  async registerUser(data: UserRegistrationData): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, env.BCRYPT_ROUNDS);

      // Create organization and user in a transaction
      const result = await prisma.$transaction(async (tx) => {
        // Create organization
        const organization = await tx.organization.create({
          data: {
            name: data.organizationName,
            industry: data.industry,
            size: data.size,
            country: data.country,
          },
        });

        // Create user
        const user = await tx.user.create({
          data: {
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            password: hashedPassword,
            role: 'admin', // First user in organization is admin
            orgId: organization.id,
            permissions: {
              canManageUsers: true,
              canManageData: true,
              canGenerateReports: true,
              canManageSettings: true,
            },
          },
          include: {
            organization: true,
          },
        });

        return { user, organization };
      });

      // Generate tokens
      const token = this.generateToken(result.user);
      const refreshToken = this.generateRefreshToken(result.user.id);

      // Store refresh token in Redis
      if (this.redis) {
        // await this.redis.setEx(
        //   `refresh_token:${result.user.id}`,
        //   7 * 24 * 60 * 60, // 7 days
        //   refreshToken
        // );
      }

      // Log successful registration
      Logger.logAuth('user_registered', result.user.id, result.organization.id, {
        email: data.email,
        organizationName: data.organizationName,
      });

      return {
        user: {
          id: result.user.id,
          email: result.user.email,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
          role: result.user.role,
          orgId: result.user.orgId,
          organization: {
            name: result.organization.name,
            industry: result.organization.industry,
            size: result.organization.size,
            country: result.organization.country,
          },
        },
        token,
        refreshToken,
      };
    } catch (error) {
      Logger.error('User registration failed', { error, email: data.email });
      throw error;
    }
  }

  // User Login
  async loginUser(data: UserLoginData): Promise<AuthResponse> {
    try {
      // Find user
      const user = await prisma.user.findUnique({
        where: { email: data.email },
        include: { organization: true },
      });

      if (!user || !user.isActive) {
        throw new Error('Invalid credentials');
      }

      // Check password
      const isValidPassword = await bcrypt.compare(data.password, user.password);
      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });

      // Generate tokens
      const token = this.generateToken(user);
      const refreshToken = this.generateRefreshToken(user.id);

      // Store refresh token in Redis
      if (this.redis) {
        // await this.redis.setEx(
        //   `refresh_token:${user.id}`,
        //   7 * 24 * 60 * 60, // 7 days
        //   refreshToken
        // );
      }

      // Log successful login
      Logger.logAuth('user_login', user.id, user.orgId, {
        email: data.email,
        lastLogin: new Date(),
      });

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          orgId: user.orgId,
          organization: {
            name: user.organization.name,
            industry: user.organization.industry,
            size: user.organization.size,
            country: user.organization.country,
          },
        },
        token,
        refreshToken,
      };
    } catch (error) {
      Logger.error('User login failed', { error, email: data.email });
      throw error;
    }
  }

  // Generate JWT Token
  private generateToken(user: any): string {
    const payload: Omit<TokenPayload, 'iat' | 'exp'> = {
      userId: user.id,
      email: user.email,
      orgId: user.orgId,
      role: user.role,
    };

    return jwt.sign(payload, env.JWT.SECRET, {
      expiresIn: env.JWT.EXPIRES_IN,
    });
  }

  // Generate Refresh Token
  private generateRefreshToken(userId: string): string {
    return uuidv4();
  }

  // Refresh Access Token
  async refreshToken(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
    try {
      if (!this.redis) {
        throw new Error('Redis not available');
      }

      // Find user by refresh token
      const userId = await this.findUserByRefreshToken(refreshToken);
      if (!userId) {
        throw new Error('Invalid refresh token');
      }

      // Get user data
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { organization: true },
      });

      if (!user || !user.isActive) {
        throw new Error('User not found or inactive');
      }

      // Generate new tokens
      const newToken = this.generateToken(user);
      const newRefreshToken = this.generateRefreshToken(user.id);

      // Update refresh token in Redis
      // await this.redis.del(`refresh_token:${userId}`);
      // await this.redis.setEx(
      //   `refresh_token:${userId}`,
      //   7 * 24 * 60 * 60, // 7 days
      //   newRefreshToken
      // );

      // Log token refresh
      Logger.logAuth('token_refreshed', userId, user.orgId);

      return {
        token: newToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      Logger.error('Token refresh failed', { error });
      throw error;
    }
  }

  // Find user by refresh token
  private async findUserByRefreshToken(refreshToken: string): Promise<string | null> {
    if (!this.redis) {
      return null;
    }

    // This is a simplified approach - in production, you might want to store
    // refresh tokens with user IDs as keys for better performance
    // const keys = await this.redis.client.keys('refresh_token:*');
    
    // for (const key of keys) {
    //   const storedToken = await this.redis.get(key);
    //   if (storedToken === refreshToken) {
    //     return key.replace('refresh_token:', '');
    //   }
    // }

    return null;
  }

  // Logout user
  async logout(userId: string): Promise<void> {
    try {
      // Remove refresh token from Redis
      if (this.redis) {
        // await this.redis.del(`refresh_token:${userId}`);
      }

      // Log logout
      Logger.logAuth('user_logout', userId, '');
    } catch (error) {
      Logger.error('Logout failed', { error, userId });
      throw error;
    }
  }

  // Change password
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      // Get user
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, user.password);
      if (!isValidPassword) {
        throw new Error('Current password is incorrect');
      }

      // Hash new password
      const hashedNewPassword = await bcrypt.hash(newPassword, env.BCRYPT_ROUNDS);

      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: { password: hashedNewPassword },
      });

      // Log password change
      Logger.logAuth('password_changed', userId, user.orgId);

      // Invalidate all refresh tokens for security
      if (this.redis) {
        // await this.redis.del(`refresh_token:${userId}`);
      }
    } catch (error) {
      Logger.error('Password change failed', { error, userId });
      throw error;
    }
  }

  // Reset password (forgot password flow)
  async resetPassword(email: string): Promise<string> {
    try {
      // Find user
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Generate reset token
      const resetToken = uuidv4();
      const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      // Store reset token in Redis
      if (this.redis) {
        // await this.redis.setEx(
        //   `reset_token:${resetToken}`,
        //   60 * 60, // 1 hour
        //   user.id
        // );
      }

      // Log password reset request
      Logger.logAuth('password_reset_requested', user.id, user.orgId, { email });

      // In production, send email with reset token
      // For now, return the token (remove this in production)
      return resetToken;
    } catch (error) {
      Logger.error('Password reset failed', { error, email });
      throw error;
    }
  }

  // Confirm password reset
  async confirmPasswordReset(resetToken: string, newPassword: string): Promise<void> {
    try {
      if (!this.redis) {
        throw new Error('Redis not available');
      }

      // Get user ID from reset token
      // const userId = await this.redis.get(`reset_token:${resetToken}`);
      // if (!userId) {
      //   throw new Error('Invalid or expired reset token');
      // }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, env.BCRYPT_ROUNDS);

      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: { password: hashedPassword },
      });

      // Remove reset token
      // await this.redis.del(`reset_token:${resetToken}`);

      // Invalidate all refresh tokens for security
      // await this.redis.del(`refresh_token:${userId}`);

      // Log password reset
      Logger.logAuth('password_reset_completed', userId, '');
    } catch (error) {
      Logger.error('Password reset confirmation failed', { error });
      throw error;
    }
  }

  // Verify token
  verifyToken(token: string): TokenPayload {
    try {
      return jwt.verify(token, env.JWT.SECRET) as TokenPayload;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  // Get user permissions
  async getUserPermissions(userId: string): Promise<any> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { permissions: true, role: true },
      });

      if (!user) {
        throw new Error('User not found');
      }

      return {
        role: user.role,
        permissions: user.permissions,
      };
    } catch (error) {
      Logger.error('Failed to get user permissions', { error, userId });
      throw error;
    }
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
