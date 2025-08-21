import { prisma } from '../db/prisma.js';
import { Logger } from '../config/logger.js';

export interface CalculationResult {
  metricId: string;
  metricName: string;
  value: number;
  unit: string;
  calculationMethod: string;
  dataPoints: number;
  confidence: number;
  lastUpdated: Date;
  trend?: 'increasing' | 'decreasing' | 'stable';
  trendValue?: number;
}

export interface AggregationResult {
  categoryId: string;
  categoryName: string;
  totalMetrics: number;
  averageScore: number;
  complianceScore: number;
  metrics: CalculationResult[];
}

export interface ComplianceResult {
  framework: string;
  overallScore: number;
  categoryScores: Record<string, number>;
  status: 'compliant' | 'non_compliant' | 'partial';
  recommendations: string[];
  nextReviewDate: Date;
}

/**
 * Calculate ESG metric value based on data points
 */
export async function calculateMetricValue(
  metricId: string,
  orgId: string,
  reportingPeriod?: string,
  facilityId?: string
): Promise<CalculationResult | null> {
  try {
    // Get metric details
    const metric = await prisma.esgMetric.findUnique({
      where: { id: metricId },
      include: { category: true }
    });

    if (!metric) {
      throw new Error('Metric not found');
    }

    // Build query for data points
    const whereClause: any = {
      metricId,
      orgId
    };

    if (reportingPeriod) {
      whereClause.reportingPeriod = reportingPeriod;
    }

    if (facilityId) {
      whereClause.facilityId = facilityId;
    }

    // Get relevant data points
    const dataPoints = await prisma.esgDataPoint.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' }
    });

    if (dataPoints.length === 0) {
      Logger.warn('No data points found for calculation', { metricId, orgId, reportingPeriod });
      return null;
    }

    // Calculate value based on metric type and calculation method
    const calculatedValue = await performCalculation(dataPoints, metric);
    
    // Calculate trend if we have multiple periods
    const trend = await calculateTrend(metricId, orgId, facilityId);
    
    // Calculate confidence based on data quality
    const confidence = calculateConfidence(dataPoints);

    const result: CalculationResult = {
      metricId: metric.id,
      metricName: metric.name,
      value: calculatedValue,
      unit: metric.unit || 'unit',
      calculationMethod: metric.calculationMethod || 'default',
      dataPoints: dataPoints.length,
      confidence,
      lastUpdated: new Date(),
      trend: trend.trend,
      trendValue: trend.trendValue
    };

    Logger.info('Metric calculation completed', { 
      metricId, 
      value: calculatedValue, 
      dataPoints: dataPoints.length 
    });

    return result;

  } catch (error) {
    Logger.error('Metric calculation failed', { error, metricId, orgId });
    throw error;
  }
}

/**
 * Perform the actual calculation based on metric type and method
 */
async function performCalculation(dataPoints: any[], metric: any): Promise<number> {
  const values = dataPoints.map(dp => {
    try {
      return JSON.parse(dp.value);
    } catch {
      return dp.value;
    }
  }).filter(v => v !== null && v !== undefined);

  if (values.length === 0) {
    throw new Error('No valid values found for calculation');
  }

  // Apply calculation method
  switch (metric.calculationMethod?.toLowerCase()) {
    case 'sum':
      return values.reduce((sum, val) => sum + Number(val), 0);
    
    case 'average':
    case 'mean':
      return values.reduce((sum, val) => sum + Number(val), 0) / values.length;
    
    case 'median':
      const sorted = values.map(v => Number(v)).sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 === 0 
        ? (sorted[mid - 1] + sorted[mid]) / 2 
        : sorted[mid];
    
    case 'min':
      return Math.min(...values.map(v => Number(v)));
    
    case 'max':
      return Math.max(...values.map(v => Number(v)));
    
    case 'latest':
      return Number(values[0]); // First value is most recent due to ordering
    
    case 'weighted_average':
      // Simple weighted average - could be enhanced with time-based weights
      return values.reduce((sum, val) => sum + Number(val), 0) / values.length;
    
    default:
      // Default to average
      return values.reduce((sum, val) => sum + Number(val), 0) / values.length;
  }
}

/**
 * Calculate trend over time
 */
async function calculateTrend(
  metricId: string, 
  orgId: string, 
  facilityId?: string
): Promise<{ trend: 'increasing' | 'decreasing' | 'stable', trendValue?: number }> {
  try {
    // Get data points from last 3 periods for trend analysis
    const dataPoints = await prisma.esgDataPoint.findMany({
      where: {
        metricId,
        orgId,
        facilityId: facilityId || null
      },
      orderBy: { reportingPeriod: 'desc' },
      take: 3
    });

    if (dataPoints.length < 2) {
      return { trend: 'stable' };
    }

    // Parse values and calculate trend
    const values = dataPoints.map(dp => {
      try {
        return JSON.parse(dp.value);
      } catch {
        return dp.value;
      }
    }).map(v => Number(v));

    if (values.length < 2) {
      return { trend: 'stable' };
    }

    // Simple trend calculation
    const firstValue = values[values.length - 1];
    const lastValue = values[0];
    const change = lastValue - firstValue;
    const changePercent = (change / firstValue) * 100;

    let trend: 'increasing' | 'decreasing' | 'stable';
    if (Math.abs(changePercent) < 5) {
      trend = 'stable';
    } else if (change > 0) {
      trend = 'increasing';
    } else {
      trend = 'decreasing';
    }

    return { trend, trendValue: changePercent };

  } catch (error) {
    Logger.warn('Trend calculation failed', { error, metricId });
    return { trend: 'stable' };
  }
}

/**
 * Calculate confidence score based on data quality
 */
function calculateConfidence(dataPoints: any[]): number {
  if (dataPoints.length === 0) return 0;

  let totalScore = 0;
  let maxScore = 0;

  for (const dp of dataPoints) {
    let score = 0;
    
    // Data quality score
    switch (dp.dataQuality) {
      case 'high':
        score += 3;
        break;
      case 'medium':
        score += 2;
        break;
      case 'low':
        score += 1;
        break;
      default:
        score += 1;
    }

    // Verification score
    if (dp.isVerified) {
      score += 2;
    }

    // Recency score (more recent = higher score)
    const daysSinceUpdate = (Date.now() - new Date(dp.updatedAt).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceUpdate <= 30) {
      score += 2;
    } else if (daysSinceUpdate <= 90) {
      score += 1;
    }

    totalScore += score;
    maxScore += 7; // Max possible score per data point
  }

  return Math.round((totalScore / maxScore) * 100);
}

/**
 * Calculate aggregated ESG scores for a category
 */
export async function calculateCategoryScore(
  categoryId: string,
  orgId: string,
  reportingPeriod?: string
): Promise<AggregationResult | null> {
  try {
    // Get category and its metrics
    const category = await prisma.esgCategory.findUnique({
      where: { id: categoryId },
      include: {
        metrics: {
          where: { isActive: true }
        }
      }
    });

    if (!category || category.metrics.length === 0) {
      return null;
    }

    // Calculate scores for each metric
    const metricResults: CalculationResult[] = [];
    let totalScore = 0;
    let validMetrics = 0;

    for (const metric of category.metrics) {
      const result = await calculateMetricValue(metric.id, orgId, reportingPeriod);
      if (result) {
        metricResults.push(result);
        totalScore += result.value;
        validMetrics++;
      }
    }

    if (validMetrics === 0) {
      return null;
    }

    const averageScore = totalScore / validMetrics;
    
    // Calculate compliance score (normalized to 0-100)
    const complianceScore = normalizeScore(averageScore, category);

    const aggregationResult: AggregationResult = {
      categoryId: category.id,
      categoryName: category.name,
      totalMetrics: category.metrics.length,
      averageScore,
      complianceScore,
      metrics: metricResults
    };

    Logger.info('Category score calculation completed', { 
      categoryId, 
      averageScore, 
      complianceScore 
    });

    return aggregationResult;

  } catch (error) {
    Logger.error('Category score calculation failed', { error, categoryId, orgId });
    throw error;
  }
}

/**
 * Calculate overall ESG compliance score
 */
export async function calculateComplianceScore(
  orgId: string,
  framework: string = 'GRI',
  reportingPeriod?: string
): Promise<ComplianceResult> {
  try {
    // Get all active categories for the framework
    const categories = await prisma.esgCategory.findMany({
      where: {
        framework,
        isActive: true,
        parentId: null // Only top-level categories
      },
      include: {
        children: {
          where: { isActive: true }
        }
      }
    });

    const categoryScores: Record<string, number> = {};
    let totalScore = 0;
    let validCategories = 0;

    // Calculate scores for each category
    for (const category of categories) {
      const score = await calculateCategoryScore(category.id, orgId, reportingPeriod);
      if (score) {
        categoryScores[category.name] = score.complianceScore;
        totalScore += score.complianceScore;
        validCategories++;
      }
    }

    const overallScore = validCategories > 0 ? totalScore / validCategories : 0;

    // Determine compliance status
    let status: 'compliant' | 'non_compliant' | 'partial';
    if (overallScore >= 80) {
      status = 'compliant';
    } else if (overallScore >= 60) {
      status = 'partial';
    } else {
      status = 'non_compliant';
    }

    // Generate recommendations
    const recommendations = generateRecommendations(categoryScores, overallScore);

    const complianceResult: ComplianceResult = {
      framework,
      overallScore,
      categoryScores,
      status,
      recommendations,
      nextReviewDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    };

    Logger.info('Compliance score calculation completed', { 
      framework, 
      overallScore, 
      status 
    });

    return complianceResult;

  } catch (error) {
    Logger.error('Compliance score calculation failed', { error, orgId, framework });
    throw error;
  }
}

/**
 * Normalize score to 0-100 range
 */
function normalizeScore(score: number, category: any): number {
  // This is a simplified normalization - could be enhanced with category-specific ranges
  if (score <= 0) return 0;
  if (score >= 100) return 100;
  
  // Assume scores are typically in 0-100 range, but allow for outliers
  return Math.max(0, Math.min(100, score));
}

/**
 * Generate recommendations based on scores
 */
function generateRecommendations(
  categoryScores: Record<string, number>, 
  overallScore: number
): string[] {
  const recommendations: string[] = [];

  // Overall recommendations
  if (overallScore < 60) {
    recommendations.push('Immediate action required to improve ESG performance');
  } else if (overallScore < 80) {
    recommendations.push('Focus on improving underperforming areas');
  }

  // Category-specific recommendations
  for (const [category, score] of Object.entries(categoryScores)) {
    if (score < 50) {
      recommendations.push(`Priority: Improve ${category} performance (current: ${score.toFixed(1)})`);
    } else if (score < 70) {
      recommendations.push(`Focus on ${category} improvements (current: ${score.toFixed(1)})`);
    }
  }

  // General recommendations
  if (recommendations.length === 0) {
    recommendations.push('Maintain current performance levels');
    recommendations.push('Consider setting more ambitious targets');
  }

  return recommendations;
}

/**
 * Get ESG performance dashboard data
 */
export async function getDashboardData(orgId: string): Promise<any> {
  try {
    // Get recent calculations
    const recentMetrics = await prisma.esgDataPoint.findMany({
      where: { orgId },
      include: {
        metric: {
          include: { category: true }
        }
      },
      orderBy: { updatedAt: 'desc' },
      take: 10
    });

    // Calculate key performance indicators
    const kpis = await calculateKPIs(orgId);

    // Get compliance status
    const compliance = await calculateComplianceScore(orgId);

    return {
      recentMetrics,
      kpis,
      compliance,
      lastUpdated: new Date()
    };

  } catch (error) {
    Logger.error('Dashboard data retrieval failed', { error, orgId });
    throw error;
  }
}

/**
 * Calculate key performance indicators
 */
async function calculateKPIs(orgId: string): Promise<any> {
  // This would calculate various KPIs like:
  // - Total metrics tracked
  // - Data completeness
  // - Performance trends
  // - Compliance gaps
  
  return {
    totalMetrics: 0,
    dataCompleteness: 0,
    averagePerformance: 0,
    complianceGaps: 0
  };
}
