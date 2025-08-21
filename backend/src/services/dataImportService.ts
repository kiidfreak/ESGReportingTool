import * as XLSX from 'xlsx';
import * as csv from 'csv-parser';
import { Readable } from 'stream';
import { Logger } from '../config/logger.js';

export interface ProcessedDataItem {
  value: any;
  unit?: string;
  notes?: string;
  row?: number;
  errors?: string[];
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ImportTemplate {
  id: string;
  name: string;
  description: string;
  fields: string[];
  mappings: Record<string, string>;
  validationRules: Record<string, any>;
}

/**
 * Process Excel file and extract ESG data
 */
export async function processExcelFile(
  buffer: Buffer, 
  metric: any
): Promise<ProcessedDataItem[]> {
  try {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    // Skip header row and process data
    const dataRows = jsonData.slice(1);
    const processedData: ProcessedDataItem[] = [];
    
    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i] as any[];
      if (!row || row.length === 0) continue;
      
      try {
        const item = processDataRow(row, metric, i + 2); // +2 for header + 0-based index
        if (item) {
          processedData.push(item);
        }
      } catch (error) {
        Logger.warn('Failed to process Excel row', { 
          row: i + 2, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    }
    
    Logger.info('Excel file processed successfully', { 
      totalRows: dataRows.length, 
      processedRows: processedData.length 
    });
    
    return processedData;
    
  } catch (error) {
    Logger.error('Failed to process Excel file', { error });
    throw new Error('Failed to process Excel file');
  }
}

/**
 * Process CSV file and extract ESG data
 */
export async function processCSVFile(
  buffer: Buffer, 
  metric: any
): Promise<ProcessedDataItem[]> {
  return new Promise((resolve, reject) => {
    const results: ProcessedDataItem[] = [];
    const stream = Readable.from(buffer);
    let rowIndex = 1; // Start from 1 for header
    
    stream
      .pipe(csv())
      .on('data', (row: any) => {
        try {
          const item = processDataRow(Object.values(row), metric, rowIndex + 1);
          if (item) {
            results.push(item);
          }
        } catch (error) {
          Logger.warn('Failed to process CSV row', { 
            row: rowIndex + 1, 
            error: error instanceof Error ? error.message : 'Unknown error' 
          });
        }
        rowIndex++;
      })
      .on('end', () => {
        Logger.info('CSV file processed successfully', { 
          totalRows: rowIndex, 
          processedRows: results.length 
        });
        resolve(results);
      })
      .on('error', (error) => {
        Logger.error('Failed to process CSV file', { error });
        reject(new Error('Failed to process CSV file'));
      });
  });
}

/**
 * Process a single data row and convert it to the expected format
 */
function processDataRow(
  row: any[], 
  metric: any, 
  rowNumber: number
): ProcessedDataItem | null {
  if (!row || row.length < 1) return null;
  
  try {
    // Extract value from the first column (assuming it's the main value)
    const rawValue = row[0];
    if (rawValue === null || rawValue === undefined || rawValue === '') {
      return null;
    }
    
    // Convert value based on metric data type
    const processedValue = convertValueByType(rawValue, metric.dataType);
    
    // Extract unit from second column if available
    const unit = row[1] || metric.unit;
    
    // Extract notes from third column if available
    const notes = row[2] || '';
    
    return {
      value: processedValue,
      unit,
      notes,
      row: rowNumber
    };
    
  } catch (error) {
    Logger.warn('Failed to process data row', { 
      row: rowNumber, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
    return null;
  }
}

/**
 * Convert raw value to the appropriate type based on metric data type
 */
function convertValueByType(rawValue: any, dataType?: string): any {
  if (!dataType) return rawValue;
  
  switch (dataType.toLowerCase()) {
    case 'numeric':
      const numValue = parseFloat(rawValue);
      if (isNaN(numValue)) {
        throw new Error(`Invalid numeric value: ${rawValue}`);
      }
      return numValue;
      
    case 'percentage':
      const percentValue = parseFloat(rawValue);
      if (isNaN(percentValue)) {
        throw new Error(`Invalid percentage value: ${rawValue}`);
      }
      // Convert to decimal if it's already a percentage (e.g., 50 -> 0.5)
      return percentValue > 1 ? percentValue / 100 : percentValue;
      
    case 'boolean':
      if (typeof rawValue === 'boolean') return rawValue;
      if (typeof rawValue === 'string') {
        const lowerValue = rawValue.toLowerCase();
        if (['true', 'yes', '1', 'on'].includes(lowerValue)) return true;
        if (['false', 'no', '0', 'off'].includes(lowerValue)) return false;
      }
      throw new Error(`Invalid boolean value: ${rawValue}`);
      
    case 'text':
    default:
      return String(rawValue);
  }
}

/**
 * Validate processed data against metric requirements
 */
export async function validateDataFormat(
  data: ProcessedDataItem[], 
  metric: any
): Promise<ValidationResult> {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  if (!data || data.length === 0) {
    errors.push('No data provided for validation');
    return { isValid: false, errors, warnings };
  }
  
  for (const item of data) {
    // Validate required fields
    if (item.value === null || item.value === undefined) {
      errors.push(`Row ${item.row}: Value is required`);
      continue;
    }
    
    // Validate data type
    try {
      validateValueType(item.value, metric.dataType);
    } catch (error) {
      errors.push(`Row ${item.row}: ${error instanceof Error ? error.message : 'Invalid data type'}`);
    }
    
    // Validate value ranges if specified
    if (metric.dataType === 'numeric' || metric.dataType === 'percentage') {
      const numValue = Number(item.value);
      if (metric.dataType === 'percentage' && (numValue < 0 || numValue > 1)) {
        warnings.push(`Row ${item.row}: Percentage value should be between 0 and 1`);
      }
    }
    
    // Validate unit if required
    if (metric.unit && !item.unit) {
      warnings.push(`Row ${item.row}: Unit is recommended for this metric`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Validate that a value matches the expected data type
 */
function validateValueType(value: any, expectedType?: string): void {
  if (!expectedType) return;
  
  switch (expectedType.toLowerCase()) {
    case 'numeric':
      if (typeof value !== 'number' || isNaN(value)) {
        throw new Error('Value must be a valid number');
      }
      break;
      
    case 'percentage':
      if (typeof value !== 'number' || isNaN(value) || value < 0 || value > 1) {
        throw new Error('Value must be a valid percentage between 0 and 1');
      }
      break;
      
    case 'boolean':
      if (typeof value !== 'boolean') {
        throw new Error('Value must be a boolean');
      }
      break;
      
    case 'text':
      if (typeof value !== 'string') {
        throw new Error('Value must be a string');
      }
      break;
  }
}

/**
 * Get available import templates
 */
export async function getImportTemplates(): Promise<ImportTemplate[]> {
  return [
    {
      id: 'default',
      name: 'Default Template',
      description: 'Standard ESG data import template with value, unit, and notes',
      fields: ['value', 'unit', 'notes'],
      mappings: {
        'value': 'A',
        'unit': 'B', 
        'notes': 'C'
      },
      validationRules: {
        'value': { required: true, type: 'auto' },
        'unit': { required: false, type: 'string' },
        'notes': { required: false, type: 'string' }
      }
    },
    {
      id: 'simple',
      name: 'Simple Template',
      description: 'Basic template with just values',
      fields: ['value'],
      mappings: {
        'value': 'A'
      },
      validationRules: {
        'value': { required: true, type: 'auto' }
      }
    }
  ];
}

/**
 * Generate sample import template file
 */
export async function generateTemplateFile(
  template: ImportTemplate, 
  format: 'excel' | 'csv' = 'excel'
): Promise<Buffer> {
  try {
    // Create sample data
    const sampleData = [
      template.fields, // Header row
      ...Array(5).fill(null).map((_, i) => 
        template.fields.map(field => {
          switch (field) {
            case 'value':
              return i === 0 ? '100' : i === 1 ? '25.5' : i === 2 ? 'true' : i === 3 ? 'Sample text' : '';
            case 'unit':
              return i === 0 ? 'kg' : i === 1 ? '%' : i === 2 ? 'boolean' : i === 3 ? 'text' : '';
            case 'notes':
              return i === 0 ? 'Sample value 1' : i === 1 ? 'Sample value 2' : i === 2 ? 'Sample value 3' : i === 3 ? 'Sample value 4' : '';
            default:
              return '';
          }
        })
      )
    ];
    
    if (format === 'excel') {
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.aoa_to_sheet(sampleData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Template');
      return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    } else {
      // CSV format
      const csvContent = sampleData.map(row => 
        row.map(cell => `"${cell || ''}"`).join(',')
      ).join('\n');
      return Buffer.from(csvContent, 'utf-8');
    }
    
  } catch (error) {
    Logger.error('Failed to generate template file', { error, template: template.id });
    throw new Error('Failed to generate template file');
  }
}
