import { Router } from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import { prisma } from '../db/prisma.js';
import { authenticateToken, requireRole, validate } from '../middleware/index.js';
import { Logger } from '../config/logger.js';
import { processExcelFile, processCSVFile, validateDataFormat } from '../services/dataImportService.js';

const router = Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.mimetype === 'application/vnd.ms-excel' ||
        file.mimetype === 'text/csv') {
      cb(null, true);
    } else {
      cb(new Error('Only Excel and CSV files are allowed'));
    }
  }
});

// Validation schemas
const importDataValidation = [
  body('metricId').isString().trim().notEmpty().withMessage('Metric ID is required'),
  body('reportingPeriod').isString().trim().notEmpty().withMessage('Reporting period is required'),
  body('facilityId').optional().isString().trim(),
  body('dataQuality').optional().isIn(['high', 'medium', 'low']),
  body('notes').optional().isString().trim(),
];

const bulkImportValidation = [
  body('template').isString().trim().notEmpty().withMessage('Import template is required'),
  body('overwrite').optional().isBoolean(),
  body('validateOnly').optional().isBoolean(),
];

/**
 * @route   POST /data-import/upload
 * @desc    Upload and process ESG data file (Excel/CSV)
 * @access  Private (Authenticated users)
 */
router.post('/upload', 
  authenticateToken, 
  requireRole(['admin', 'user']), 
  upload.single('file'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ 
          success: false, 
          error: 'No file uploaded' 
        });
      }

      const { metricId, reportingPeriod, facilityId, dataQuality, notes } = req.body;
      
      // Validate the metric exists
      const metric = await prisma.esgMetric.findUnique({
        where: { id: metricId },
        include: { category: true }
      });

      if (!metric) {
        return res.status(404).json({ 
          success: false, 
          error: 'Metric not found' 
        });
      }

      // Process file based on type
      let processedData;
      if (req.file.mimetype.includes('excel') || req.file.mimetype.includes('spreadsheet')) {
        processedData = await processExcelFile(req.file.buffer, metric);
      } else if (req.file.mimetype === 'text/csv') {
        processedData = await processCSVFile(req.file.buffer, metric);
      } else {
        return res.status(400).json({ 
          success: false, 
          error: 'Unsupported file type' 
        });
      }

      // Validate data format
      const validationResult = await validateDataFormat(processedData, metric);
      if (!validationResult.isValid) {
        return res.status(400).json({
          success: false,
          error: 'Data validation failed',
          details: validationResult.errors
        });
      }

      // Import data points
      const importResult = await importDataPoints(
        processedData, 
        req.user!.orgId, 
        metricId, 
        reportingPeriod, 
        facilityId, 
        dataQuality, 
        notes
      );

      Logger.logDataImport(
        req.file.originalname, 
        importResult.imported, 
        true, 
        { 
          metricId, 
          reportingPeriod, 
          userId: req.user!.id 
        }
      );

      res.json({
        success: true,
        message: `Successfully imported ${importResult.imported} data points`,
        data: {
          imported: importResult.imported,
          skipped: importResult.skipped,
          errors: importResult.errors
        }
      });

    } catch (error) {
      Logger.error('Data import failed', { error, userId: req.user?.id });
      res.status(500).json({
        success: false,
        error: 'Data import failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
);

/**
 * @route   POST /data-import/bulk
 * @desc    Bulk import ESG data with template mapping
 * @access  Private (Admin only)
 */
router.post('/bulk', 
  authenticateToken, 
  requireRole(['admin']), 
  upload.single('file'),
  validate(bulkImportValidation),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ 
          success: false, 
          error: 'No file uploaded' 
        });
      }

      const { template, overwrite = false, validateOnly = false } = req.body;

      // Process bulk import
      const result = await processBulkImport(
        req.file, 
        template, 
        req.user!.orgId, 
        overwrite, 
        validateOnly
      );

      if (validateOnly) {
        return res.json({
          success: true,
          message: 'Validation completed',
          data: {
            validRecords: result.validRecords,
            invalidRecords: result.invalidRecords,
            totalRecords: result.totalRecords
          }
        });
      }

      Logger.logDataImport(
        req.file.originalname, 
        result.imported, 
        true, 
        { 
          template, 
          userId: req.user!.id,
          bulk: true 
        }
      );

      res.json({
        success: true,
        message: `Bulk import completed. ${result.imported} records imported.`,
        data: {
          imported: result.imported,
          skipped: result.skipped,
          errors: result.errors,
          totalRecords: result.totalRecords
        }
      });

    } catch (error) {
      Logger.error('Bulk import failed', { error, userId: req.user?.id });
      res.status(500).json({
        success: false,
        error: 'Bulk import failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
);

/**
 * @route   GET /data-import/templates
 * @desc    Get available import templates
 * @access  Private (Authenticated users)
 */
router.get('/templates', authenticateToken, async (req, res) => {
  try {
    const templates = await getImportTemplates(req.user!.orgId);
    
    res.json({
      success: true,
      data: templates
    });
  } catch (error) {
    Logger.error('Failed to get import templates', { error, userId: req.user?.id });
    res.status(500).json({
      success: false,
      error: 'Failed to get import templates'
    });
  }
});

/**
 * @route   GET /data-import/export
 * @desc    Export ESG data in various formats
 * @access  Private (Authenticated users)
 */
router.get('/export', authenticateToken, async (req, res) => {
  try {
    const { 
      format = 'csv', 
      metricIds, 
      startDate, 
      endDate, 
      facilityIds 
    } = req.query;

    const exportData = await exportESGData(
      req.user!.orgId,
      format as string,
      metricIds as string,
      startDate as string,
      endDate as string,
      facilityIds as string
    );

    res.setHeader('Content-Type', getContentType(format as string));
    res.setHeader('Content-Disposition', `attachment; filename="esg-data-${Date.now()}.${format}"`);
    res.send(exportData);

  } catch (error) {
    Logger.error('Data export failed', { error, userId: req.user?.id });
    res.status(500).json({
      success: false,
      error: 'Data export failed'
    });
  }
});

// Helper functions
async function importDataPoints(
  data: any[], 
  orgId: string, 
  metricId: string, 
  reportingPeriod: string, 
  facilityId?: string, 
  dataQuality?: string, 
  notes?: string
) {
  const imported = [];
  const skipped = [];
  const errors = [];

  for (const item of data) {
    try {
      // Check if data point already exists
      const existing = await prisma.esgDataPoint.findUnique({
        where: {
          orgId_metricId_reportingPeriod_facilityId: {
            orgId,
            metricId,
            reportingPeriod,
            facilityId: facilityId || null
          }
        }
      });

      if (existing) {
        skipped.push({ ...item, reason: 'Already exists' });
        continue;
      }

      // Create new data point
      const dataPoint = await prisma.esgDataPoint.create({
        data: {
          orgId,
          metricId,
          facilityId: facilityId || null,
          value: JSON.stringify(item.value),
          unit: item.unit,
          reportingPeriod,
          dataQuality: dataQuality || 'medium',
          notes: notes || item.notes,
        }
      });

      imported.push(dataPoint);
    } catch (error) {
      errors.push({ ...item, error: error instanceof Error ? error.message : 'Unknown error' });
    }
  }

  return { imported, skipped, errors };
}

async function processBulkImport(file: Express.Multer.File, template: string, orgId: string, overwrite: boolean, validateOnly: boolean) {
  // This would implement bulk import logic with template mapping
  // For now, return a placeholder
  return {
    imported: 0,
    skipped: 0,
    errors: [],
    validRecords: 0,
    invalidRecords: 0,
    totalRecords: 0
  };
}

async function getImportTemplates(orgId: string) {
  // This would return organization-specific import templates
  return [
    {
      id: 'default',
      name: 'Default Template',
      description: 'Standard ESG data import template',
      fields: ['metric', 'value', 'unit', 'reportingPeriod', 'facility']
    }
  ];
}

async function exportESGData(orgId: string, format: string, metricIds?: string, startDate?: string, endDate?: string, facilityIds?: string) {
  // This would implement data export logic
  // For now, return placeholder data
  return 'placeholder-export-data';
}

function getContentType(format: string): string {
  switch (format.toLowerCase()) {
    case 'csv':
      return 'text/csv';
    case 'excel':
      return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    case 'json':
      return 'application/json';
    default:
      return 'text/plain';
  }
}

export default router;
