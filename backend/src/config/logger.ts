import winston from 'winston';
import path from 'path';
import env from './env.js';

// Create logs directory if it doesn't exist
import { mkdirSync } from 'fs';
import { dirname } from 'path';

const logsDir = path.dirname(env.LOG.FILE);
try {
  mkdirSync(logsDir, { recursive: true });
} catch (error) {
  // Directory already exists or cannot be created
}

// Custom log format
const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss',
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let log = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    
    if (Object.keys(meta).length > 0) {
      log += ` ${JSON.stringify(meta)}`;
    }
    
    if (stack) {
      log += `\n${stack}`;
    }
    
    return log;
  })
);

// Console format for development
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({
    format: 'HH:mm:ss',
  }),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let log = `${timestamp} [${level}]: ${message}`;
    
    if (Object.keys(meta).length > 0) {
      log += ` ${JSON.stringify(meta)}`;
    }
    
    if (stack) {
      log += `\n${stack}`;
    }
    
    return log;
  })
);

// Create logger instance
const logger = winston.createLogger({
  level: env.LOG.LEVEL,
  format: logFormat,
  defaultMeta: {
    service: 'esg-platform',
    environment: env.NODE_ENV,
  },
  transports: [
    // File transport for all logs
    new winston.transports.File({
      filename: env.LOG.FILE,
      maxsize: 10485760, // 10MB
      maxFiles: 5,
      tailable: true,
    }),
    
    // Separate file for error logs
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 10485760, // 10MB
      maxFiles: 5,
      tailable: true,
    }),
    
    // Separate file for access logs
    new winston.transports.File({
      filename: path.join(logsDir, 'access.log'),
      level: 'info',
      maxsize: 10485760, // 10MB
      maxFiles: 5,
      tailable: true,
    }),
  ],
});

// Add console transport in development
if (env.NODE_ENV === 'development') {
  logger.add(
    new winston.transports.Console({
      format: consoleFormat,
    })
  );
}

// Create stream for Morgan HTTP logging
export const stream = {
  write: (message: string) => {
    logger.info(message.trim());
  },
};

// Log levels
export const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  verbose: 4,
  debug: 5,
  silly: 6,
};

// Log colors
export const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  verbose: 'cyan',
  debug: 'white',
  silly: 'grey',
};

// Add colors to Winston
winston.addColors(colors);

// Logger utility functions
export class Logger {
  // Error logging
  static error(message: string, meta?: any, error?: Error): void {
    logger.error(message, { ...meta, error: error?.stack });
  }

  // Warning logging
  static warn(message: string, meta?: any): void {
    logger.warn(message, meta);
  }

  // Info logging
  static info(message: string, meta?: any): void {
    logger.info(message, meta);
  }

  // HTTP request logging
  static http(message: string, meta?: any): void {
    logger.http(message, meta);
  }

  // Debug logging
  static debug(message: string, meta?: any): void {
    logger.debug(message, meta);
  }

  // Verbose logging
  static verbose(message: string, meta?: any): void {
    logger.verbose(message, meta);
  }

  // Log API request
  static logRequest(req: any, res: any, responseTime: number): void {
    const meta = {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      responseTime: `${responseTime}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      userId: req.user?.id,
      organizationId: req.user?.orgId,
    };

    if (res.statusCode >= 400) {
      logger.warn('API Request', meta);
    } else {
      logger.info('API Request', meta);
    }
  }

  // Log database operation
  static logDatabase(operation: string, table: string, duration: number, meta?: any): void {
    logger.info('Database Operation', {
      operation,
      table,
      duration: `${duration}ms`,
      ...meta,
    });
  }

  // Log authentication event
  static logAuth(event: string, userId: string, orgId: string, meta?: any): void {
    logger.info('Authentication Event', {
      event,
      userId,
      orgId,
      ...meta,
    });
  }

  // Log compliance check
  static logCompliance(framework: string, status: string, score: number, meta?: any): void {
    logger.info('Compliance Check', {
      framework,
      status,
      score,
      ...meta,
    });
  }

  // Log data import
  static logDataImport(source: string, records: number, success: boolean, meta?: any): void {
    const level = success ? 'info' : 'error';
    logger[level]('Data Import', {
      source,
      records,
      success,
      ...meta,
    });
  }

  // Log report generation
  static logReportGeneration(reportId: string, template: string, duration: number, meta?: any): void {
    logger.info('Report Generation', {
      reportId,
      template,
      duration: `${duration}ms`,
      ...meta,
    });
  }

  // Log AI operation
  static logAI(operation: string, model: string, duration: number, meta?: any): void {
    logger.info('AI Operation', {
      operation,
      model,
      duration: `${duration}ms`,
      ...meta,
    });
  }
}

// Export default logger instance
export default logger;
