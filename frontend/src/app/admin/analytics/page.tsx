"use client"

import { useState, useEffect } from 'react'
import ProtectedRoute from '../../../components/ProtectedRoute'
import Navigation from '../../../components/Navigation'
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Building2, 
  FileText, 
  Globe,
  Activity,
  Zap,
  Target,
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react'

interface PlatformStats {
  totalCompanies: number
  activeCompanies: number
  totalUsers: number
  totalReports: number
  totalDataPoints: number
  averageESGScore: number
  platformUptime: number
  activeSessions: number
}

interface CompanyGrowth {
  month: string
  newCompanies: number
  totalCompanies: number
}

interface UserActivity {
  hour: string
  activeUsers: number
  pageViews: number
}

interface TopCompanies {
  name: string
  industry: string
  esgScore: number
  dataPoints: number
  users: number
  status: 'active' | 'inactive' | 'suspended'
}

export default function AdminAnalyticsPage() {
  const [platformStats, setPlatformStats] = useState<PlatformStats>({
    totalCompanies: 0,
    activeCompanies: 0,
    totalUsers: 0,
    totalReports: 0,
    totalDataPoints: 0,
    averageESGScore: 0,
    platformUptime: 0,
    activeSessions: 0
  })
  const [companyGrowth, setCompanyGrowth] = useState<CompanyGrowth[]>([])
  const [userActivity, setUserActivity] = useState<UserActivity[]>([])
  const [topCompanies, setTopCompanies] = useState<TopCompanies[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('7d')

  useEffect(() => {
    const loadAnalyticsData = async () => {
      setIsLoading(true)
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Sample platform stats
      setPlatformStats({
        totalCompanies: 156,
        activeCompanies: 142,
        totalUsers: 2847,
        totalReports: 892,
        totalDataPoints: 2845000,
        averageESGScore: 73.2,
        platformUptime: 99.97,
        activeSessions: 89
      })

      // Sample company growth data
      setCompanyGrowth([
        { month: 'Jan', newCompanies: 12, totalCompanies: 144 },
        { month: 'Feb', newCompanies: 8, totalCompanies: 152 },
        { month: 'Mar', newCompanies: 15, totalCompanies: 167 },
        { month: 'Apr', newCompanies: 11, totalCompanies: 178 },
        { month: 'May', newCompanies: 9, totalCompanies: 187 },
        { month: 'Jun', newCompanies: 13, totalCompanies: 200 },
        { month: 'Jul', newCompanies: 7, totalCompanies: 207 },
        { month: 'Aug', newCompanies: 14, totalCompanies: 221 },
        { month: 'Sep', newCompanies: 10, totalCompanies: 231 },
        { month: 'Oct', newCompanies: 16, totalCompanies: 247 },
        { month: 'Nov', newCompanies: 12, totalCompanies: 259 },
        { month: 'Dec', newCompanies: 18, totalCompanies: 277 }
      ])

      // Sample user activity data
      setUserActivity([
        { hour: '00:00', activeUsers: 23, pageViews: 156 },
        { hour: '04:00', activeUsers: 12, pageViews: 89 },
        { hour: '08:00', activeUsers: 156, pageViews: 1247 },
        { hour: '12:00', activeUsers: 234, pageViews: 1987 },
        { hour: '16:00', activeUsers: 198, pageViews: 1654 },
        { hour: '20:00', activeUsers: 145, pageViews: 1234 },
        { hour: '24:00', activeUsers: 67, pageViews: 456 }
      ])

      // Sample top companies
      setTopCompanies([
        {
          name: 'EcoTech Solutions',
          industry: 'Technology',
          esgScore: 87,
          dataPoints: 15420,
          users: 45,
          status: 'active'
        },
        {
          name: 'Green Manufacturing Co.',
          industry: 'Manufacturing',
          esgScore: 73,
          dataPoints: 8230,
          users: 28,
          status: 'active'
        },
        {
          name: 'Sustainable Retail Ltd.',
          industry: 'Retail',
          esgScore: 65,
          dataPoints: 4560,
          users: 32,
          status: 'active'
        },
        {
          name: 'Clean Energy Corp',
          industry: 'Energy',
          esgScore: 91,
          dataPoints: 18750,
          users: 67,
          status: 'active'
        },
        {
          name: 'BioTech Innovations',
          industry: 'Healthcare',
          esgScore: 78,
          dataPoints: 9230,
          users: 41,
          status: 'active'
        }
      ])

      setIsLoading(false)
    }

    loadAnalyticsData()
  }, [timeRange])

  const getGrowthIndicator = (current: number, previous: number) => {
    if (current > previous) return { icon: <ArrowUp className="w-4 h-4 text-green-500" />, color: 'text-green-600' }
    if (current < previous) return { icon: <ArrowDown className="w-4 h-4 text-red-500" />, color: 'text-red-600' }
    return { icon: <Minus className="w-4 h-4 text-gray-500" />, color: 'text-gray-600' }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'inactive': return 'bg-gray-100 text-gray-800'
      case 'suspended': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Platform Analytics</h1>
          <p className="text-gray-600">Comprehensive overview of platform performance and usage metrics</p>
        </div>

        {/* Time Range Selector */}
        <div className="mb-6">
          <div className="flex space-x-2 bg-white rounded-lg p-1 shadow-sm">
            {(['24h', '7d', '30d', '90d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                  timeRange === range
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {range === '24h' ? '24 Hours' : 
                 range === '7d' ? '7 Days' : 
                 range === '30d' ? '30 Days' : '90 Days'}
              </button>
            ))}
          </div>
        </div>

        {/* Platform Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Companies</p>
                <p className="text-2xl font-bold text-gray-900">{platformStats.totalCompanies.toLocaleString()}</p>
                <div className="flex items-center space-x-1 text-sm">
                  {getGrowthIndicator(platformStats.totalCompanies, 150).icon}
                  <span className={getGrowthIndicator(platformStats.totalCompanies, 150).color}>
                    +{((platformStats.totalCompanies - 150) / 150 * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Building2 className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{platformStats.totalUsers.toLocaleString()}</p>
                <div className="flex items-center space-x-1 text-sm">
                  {getGrowthIndicator(platformStats.totalUsers, 2700).icon}
                  <span className={getGrowthIndicator(platformStats.totalUsers, 2700).color}>
                    +{((platformStats.totalUsers - 2700) / 2700 * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Reports</p>
                <p className="text-2xl font-bold text-gray-900">{platformStats.totalReports.toLocaleString()}</p>
                <div className="flex items-center space-x-1 text-sm">
                  {getGrowthIndicator(platformStats.totalReports, 800).icon}
                  <span className={getGrowthIndicator(platformStats.totalReports, 800).color}>
                    +{((platformStats.totalReports - 800) / 800 * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Platform Uptime</p>
                <p className="text-2xl font-bold text-gray-900">{platformStats.platformUptime}%</p>
                <div className="flex items-center space-x-1 text-sm text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>Healthy</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts and Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Company Growth Chart */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Growth</h3>
            <div className="space-y-3">
              {companyGrowth.slice(-6).map((data, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 w-12">{data.month}</span>
                  <div className="flex-1 mx-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(data.totalCompanies / 300) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-16 text-right">
                    {data.totalCompanies}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* User Activity Chart */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">User Activity (24h)</h3>
            <div className="space-y-3">
              {userActivity.map((data, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 w-16">{data.hour}</span>
                  <div className="flex-1 mx-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(data.activeUsers / 250) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-16 text-right">
                    {data.activeUsers}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Companies */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Companies</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Industry
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ESG Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data Points
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Users
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {topCompanies.map((company, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                          <span className="text-white font-semibold text-sm">
                            {company.name.charAt(0)}
                          </span>
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{company.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {company.industry}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className={`text-sm font-medium ${
                          company.esgScore >= 80 ? 'text-green-600' :
                          company.esgScore >= 60 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {company.esgScore}/100
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {company.dataPoints.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {company.users}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(company.status)}`}>
                        {company.status.charAt(0).toUpperCase() + company.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Additional Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Insights</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Data Points</span>
                <span className="text-sm font-medium text-gray-900">{platformStats.totalDataPoints.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Avg ESG Score</span>
                <span className="text-sm font-medium text-gray-900">{platformStats.averageESGScore}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Active Sessions</span>
                <span className="text-sm font-medium text-gray-900">{platformStats.activeSessions}</span>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Response Time</span>
                <span className="text-sm font-medium text-gray-900">~45ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Error Rate</span>
                <span className="text-sm font-medium text-gray-900">0.02%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Load Average</span>
                <span className="text-sm font-medium text-gray-900">1.2</span>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Database</span>
                <span className="text-sm font-medium text-green-600">Healthy</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Cache</span>
                <span className="text-sm font-medium text-green-600">Optimal</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Storage</span>
                <span className="text-sm font-medium text-yellow-600">75%</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
