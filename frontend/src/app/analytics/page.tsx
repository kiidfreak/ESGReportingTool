"use client"

import { useState, useEffect } from 'react'
import ProtectedRoute from '../../components/ProtectedRoute'
import Navigation from '../../components/Navigation'
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Globe, 
  Leaf, 
  Users, 
  Shield,
  Activity,
  Zap,
  Award,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react'

interface ESGScore {
  environmental: number
  social: number
  governance: number
  overall: number
}

interface TrendData {
  period: string
  environmental: number
  social: number
  governance: number
}

interface KPIMetric {
  name: string
  value: string
  unit: string
  change: number
  trend: 'up' | 'down' | 'stable'
  target: string
  status: 'on-track' | 'at-risk' | 'exceeding'
}

export default function AnalyticsPage() {
  const [esgScore, setEsgScore] = useState<ESGScore>({
    environmental: 0,
    social: 0,
    governance: 0,
    overall: 0
  })
  const [trendData, setTrendData] = useState<TrendData[]>([])
  const [kpiMetrics, setKpiMetrics] = useState<KPIMetric[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState('2024')

  // Sample data for demonstration
  const sampleTrendData: TrendData[] = [
    { period: 'Q1 2023', environmental: 72, social: 68, governance: 75 },
    { period: 'Q2 2023', environmental: 74, social: 70, governance: 76 },
    { period: 'Q3 2023', environmental: 76, social: 72, governance: 77 },
    { period: 'Q4 2023', environmental: 78, social: 74, governance: 78 },
    { period: 'Q1 2024', environmental: 81, social: 77, governance: 80 }
  ]

  const sampleKPIs: KPIMetric[] = [
    {
      name: 'Carbon Footprint',
      value: '2,847',
      unit: 'tCO2e',
      change: -12.5,
      trend: 'down',
      target: '3,000',
      status: 'exceeding'
    },
    {
      name: 'Energy Efficiency',
      value: '87.3',
      unit: '%',
      change: 5.2,
      trend: 'up',
      target: '90',
      status: 'on-track'
    },
    {
      name: 'Water Consumption',
      value: '15,420',
      unit: 'm³',
      change: -8.1,
      trend: 'down',
      target: '18,000',
      status: 'exceeding'
    },
    {
      name: 'Employee Satisfaction',
      value: '4.2',
      unit: '/5',
      change: 0.3,
      trend: 'up',
      target: '4.5',
      status: 'on-track'
    },
    {
      name: 'Board Diversity',
      value: '40',
      unit: '%',
      change: 5.0,
      trend: 'up',
      target: '45',
      status: 'at-risk'
    },
    {
      name: 'Ethics Training',
      value: '95',
      unit: '%',
      change: 2.1,
      trend: 'up',
      target: '100',
      status: 'on-track'
    }
  ]

  useEffect(() => {
    // Simulate API call to fetch ESG data
    setTimeout(() => {
      setEsgScore({
        environmental: 81,
        social: 77,
        governance: 80,
        overall: 79.3
      })
      setTrendData(sampleTrendData)
      setKpiMetrics(sampleKPIs)
      setIsLoading(false)
    }, 1000)
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'exceeding':
        return 'bg-green-100 text-green-800'
      case 'on-track':
        return 'bg-blue-100 text-blue-800'
      case 'at-risk':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'exceeding':
        return <CheckCircle className="w-4 h-4" />
      case 'on-track':
        return <Clock className="w-4 h-4" />
      case 'at-risk':
        return <AlertTriangle className="w-4 h-4" />
      default:
        return <Minus className="w-4 h-4" />
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <ArrowUp className="w-4 h-4 text-green-600" />
      case 'down':
        return <ArrowDown className="w-4 h-4 text-red-600" />
      default:
        return <Minus className="w-4 h-4 text-gray-600" />
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'text-green-600'
      case 'down':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading ESG analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <ProtectedRoute>
             <Navigation />
       <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
         {/* Page Title */}
         <div className="flex justify-between items-center mb-8 pt-8 px-8">
           <div>
             <h1 className="text-2xl font-light text-gray-900 mb-2">ESG Analytics</h1>
             <p className="text-gray-600">Comprehensive ESG performance insights and trend analysis</p>
           </div>
           <div className="flex items-center space-x-4">
             <select
               value={selectedPeriod}
               onChange={(e) => setSelectedPeriod(e.target.value)}
               className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
             >
               <option value="2024">2024</option>
               <option value="2023">2023</option>
               <option value="2022">2022</option>
             </select>
             <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center space-x-2">
               <BarChart3 className="w-5 h-5" />
               <span>Export Report</span>
             </button>
           </div>
         </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* ESG Score Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Overall Score</h3>
                <Award className="w-6 h-6 text-yellow-500" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">{esgScore.overall.toFixed(1)}</div>
              <div className="text-sm text-gray-600">out of 100</div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${esgScore.overall}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Environmental</h3>
                <Leaf className="w-6 h-6 text-green-500" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">{esgScore.environmental}</div>
              <div className="text-sm text-gray-600">out of 100</div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${esgScore.environmental}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Social</h3>
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">{esgScore.social}</div>
              <div className="text-sm text-gray-600">out of 100</div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${esgScore.social}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Governance</h3>
                <Shield className="w-6 h-6 text-purple-500" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">{esgScore.governance}</div>
              <div className="text-sm text-gray-600">out of 100</div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${esgScore.governance}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Trend Analysis */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">ESG Performance Trends</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Line Chart Placeholder */}
              <div className="bg-gray-50 rounded-xl p-8 text-center">
                <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Performance Over Time</h3>
                <p className="text-gray-600">Interactive chart showing ESG scores progression</p>
              </div>

              {/* Trend Summary */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Changes</h3>
                {trendData.slice(-3).map((period, index) => {
                  const prevPeriod = trendData[trendData.length - 4 + index]
                  if (!prevPeriod) return null
                  
                  const envChange = period.environmental - prevPeriod.environmental
                  const socialChange = period.social - prevPeriod.social
                  const govChange = period.governance - prevPeriod.governance
                  
                  return (
                    <div key={period.period} className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">{period.period}</h4>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Environmental: </span>
                          <span className={envChange >= 0 ? 'text-green-600' : 'text-red-600'}>
                            {envChange >= 0 ? '+' : ''}{envChange}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">Social: </span>
                          <span className={socialChange >= 0 ? 'text-green-600' : 'text-red-600'}>
                            {socialChange >= 0 ? '+' : ''}{socialChange}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">Governance: </span>
                          <span className={govChange >= 0 ? 'text-green-600' : 'text-red-600'}>
                            {govChange >= 0 ? '+' : ''}{govChange}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* KPI Metrics Grid */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Key Performance Indicators</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {kpiMetrics.map((kpi) => (
                <div key={kpi.name} className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">{kpi.name}</h3>
                    {getStatusIcon(kpi.status)}
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-3xl font-bold text-gray-900">{kpi.value}</span>
                      <span className="text-lg text-gray-600">{kpi.unit}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      {getTrendIcon(kpi.trend)}
                      <span className={`text-sm font-medium ${getTrendColor(kpi.trend)}`}>
                        {kpi.change >= 0 ? '+' : ''}{kpi.change}%
                      </span>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(kpi.status)}`}>
                      {kpi.status.replace('-', ' ')}
                    </span>
                  </div>

                  <div className="text-sm text-gray-600">
                    Target: {kpi.target} {kpi.unit}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Benchmarking and Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Industry Benchmarking */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Industry Benchmarking</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-900">Your Score</span>
                  <span className="text-2xl font-bold text-blue-600">{esgScore.overall.toFixed(1)}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-900">Industry Average</span>
                  <span className="text-2xl font-bold text-gray-600">72.4</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-900">Top Performers</span>
                  <span className="text-2xl font-bold text-green-600">89.2</span>
                </div>
              </div>
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-green-800">
                    You're performing above industry average!
                  </span>
                </div>
              </div>
            </div>

            {/* AI Insights */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">AI-Powered Insights</h2>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">🚀 Opportunity Identified</h4>
                  <p className="text-sm text-blue-700">
                    Your environmental score has improved 12% this quarter. Consider setting more ambitious targets for next year.
                  </p>
                </div>
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 className="font-medium text-yellow-800 mb-2">⚠️ Attention Needed</h4>
                  <p className="text-sm text-yellow-700">
                    Board diversity is below target. Consider implementing diversity initiatives to improve governance score.
                  </p>
                </div>
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2">✅ Best Practice</h4>
                  <p className="text-sm text-green-700">
                    Your ethics training program is exemplary. This contributes significantly to your strong governance score.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
