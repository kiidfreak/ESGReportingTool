"use client"

import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import ProtectedRoute from '../../components/ProtectedRoute'
import Navigation from '../../components/Navigation'
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Users, 
  Globe, 
  Shield,
  Building2,
  Crown,
  Sparkles,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  Leaf,
  Eye,
  Settings,
  Plus,
  ArrowRight
} from 'lucide-react'
import Link from 'next/link'

interface DashboardStats {
  esgScore: number
  dataPoints: number
  complianceRate: number
  stakeholders: number
  reports: number
  alerts: number
}

interface RecentActivity {
  id: string
  type: 'data_import' | 'report_generated' | 'compliance_update' | 'stakeholder_contact'
  title: string
  description: string
  timestamp: Date
  status: 'success' | 'warning' | 'error' | 'info'
}

interface QuickAction {
  title: string
  description: string
  icon: React.ReactNode
  href: string
  color: string
}

function DashboardContent() {
  const { user, company, isAdmin, isCompanyAdmin, isCompanyUser } = useAuth()
  const [stats, setStats] = useState<DashboardStats>({
    esgScore: 0,
    dataPoints: 0,
    complianceRate: 0,
    stakeholders: 0,
    reports: 0,
    alerts: 0
  })
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate loading dashboard data
    const loadDashboardData = async () => {
      setIsLoading(true)
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      if (isAdmin) {
        // Admin dashboard data
        setStats({
          esgScore: 0, // Admin doesn't have ESG score
          dataPoints: 28450,
          complianceRate: 0,
          stakeholders: 0,
          reports: 156,
          alerts: 8
        })
        
        setRecentActivity([
          {
            id: '1',
            type: 'compliance_update',
            title: 'New Company Registration',
            description: 'EcoTech Solutions registered successfully',
            timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
            status: 'success'
          },
          {
            id: '2',
            type: 'report_generated',
            title: 'Monthly Platform Report',
            description: 'System generated monthly analytics report',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
            status: 'success'
          },
          {
            id: '3',
            type: 'compliance_update',
            title: 'System Maintenance',
            description: 'Scheduled maintenance completed successfully',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
            status: 'info'
          }
        ])
      } else {
        // Company dashboard data
        setStats({
          esgScore: company?.name === 'Demo Company' ? 0 : 78,
          dataPoints: company?.name === 'Demo Company' ? 0 : 12450,
          complianceRate: company?.name === 'Demo Company' ? 0 : 92,
          stakeholders: company?.name === 'Demo Company' ? 0 : 24,
          reports: company?.name === 'Demo Company' ? 0 : 12,
          alerts: company?.name === 'Demo Company' ? 0 : 3
        })
        
        setRecentActivity([
          {
            id: '1',
            type: 'data_import',
            title: 'Data Import Completed',
            description: 'Q4 sustainability data imported successfully',
            timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
            status: 'success'
          },
          {
            id: '2',
            type: 'report_generated',
            title: 'ESG Report Generated',
            description: 'Monthly ESG performance report ready',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
            status: 'success'
          },
          {
            id: '3',
            type: 'compliance_update',
            title: 'Compliance Check',
            description: 'New regulatory requirements identified',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
            status: 'warning'
          }
        ])
      }
      
      setIsLoading(false)
    }

    loadDashboardData()
  }, [isAdmin, company?.name])

  const getAdminQuickActions = (): QuickAction[] => [
    {
      title: 'Manage Companies',
      description: 'Add, edit, and monitor company accounts',
      icon: <Building2 className="w-5 h-5" />,
      href: '/admin/companies',
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'View Analytics',
      description: 'Platform-wide performance insights',
      icon: <BarChart3 className="w-5 h-5" />,
      href: '/admin/analytics',
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'User Management',
      description: 'Manage user accounts and permissions',
      icon: <Users className="w-5 h-5" />,
      href: '/admin/users',
      color: 'from-purple-500 to-purple-600'
    },
    {
      title: 'System Settings',
      description: 'Configure platform settings',
      icon: <Settings className="w-5 h-5" />,
      href: '/admin/settings',
      color: 'from-gray-500 to-gray-600'
    }
  ]

  const getCompanyQuickActions = (): QuickAction[] => [
    {
      title: 'Import Data',
      description: 'Upload ESG data and metrics',
      icon: <Plus className="w-5 h-5" />,
      href: '/data-import',
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'View Metrics',
      description: 'Check ESG performance metrics',
      icon: <Target className="w-5 h-5" />,
      href: '/metrics',
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Generate Report',
      description: 'Create AI-powered ESG reports',
      icon: <Sparkles className="w-5 h-5" />,
      href: '/reports/ai-generator',
      color: 'from-purple-500 to-purple-600'
    },
    {
      title: 'View Analytics',
      description: 'Explore ESG performance insights',
      icon: <BarChart3 className="w-5 h-5" />,
      href: '/analytics',
      color: 'from-green-500 to-green-600'
    }
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />
      case 'info': return <Clock className="w-4 h-4 text-blue-500" />
      default: return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-2xl font-light text-gray-900 mb-2">
            {isAdmin ? 'Platform Overview' : `Welcome back, ${user?.name}`}
          </h1>
          <p className="text-gray-600">
            {isAdmin 
              ? 'Monitor platform performance and manage companies'
              : `Track your ESG performance and stay compliant`
            }
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {isAdmin ? (
            // Admin stats
            <>
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Companies</p>
                    <p className="text-2xl font-light text-gray-900">{stats.dataPoints}</p>
                  </div>
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Reports</p>
                    <p className="text-2xl font-light text-gray-900">{stats.reports}</p>
                  </div>
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Alerts</p>
                    <p className="text-2xl font-light text-gray-900">{stats.alerts}</p>
                  </div>
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Status</p>
                    <p className="text-2xl font-light text-green-600">Healthy</p>
                  </div>
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                </div>
              </div>
            </>
          ) : (
            // Company stats
            <>
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">ESG Score</p>
                    <p className="text-2xl font-light text-gray-900">
                      {company?.name === 'Demo Company' ? 'N/A' : `${stats.esgScore}/100`}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Target className="w-5 h-5 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Data Points</p>
                    <p className="text-2xl font-light text-gray-900">{stats.dataPoints.toLocaleString()}</p>
                  </div>
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Compliance</p>
                    <p className="text-2xl font-light text-gray-900">{stats.complianceRate}%</p>
                  </div>
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Stakeholders</p>
                    <p className="text-2xl font-light text-gray-900">{stats.stakeholders}</p>
                  </div>
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-orange-600" />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(isAdmin ? getAdminQuickActions() : getCompanyQuickActions()).map((action, index) => (
              <Link
                key={index}
                href={action.href}
                className="group bg-white rounded-lg border border-gray-200 p-5 hover:border-gray-300 hover:shadow-sm transition-all duration-200"
              >
                <div className={`w-10 h-10 bg-gradient-to-r ${action.color} rounded-lg flex items-center justify-center mb-4`}>
                  {action.icon}
                </div>
                <h3 className="font-medium text-gray-900 mb-2">{action.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{action.description}</p>
                <div className="flex items-center text-gray-500 group-hover:text-gray-700 transition-colors">
                  <span className="text-sm">Get Started</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity & Additional Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  {getStatusIcon(activity.status)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {activity.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {activity.timestamp.toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Content */}
          <div className="space-y-6">
            {/* ESG Insights */}
            {!isAdmin && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <Sparkles className="w-5 h-5 mr-2 text-purple-600" />
                  AI Insights
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <p className="text-sm text-gray-700">
                      Environmental score improved by 2.3 points this month
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <p className="text-sm text-gray-700">
                      Consider adding more social impact metrics
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    <p className="text-sm text-gray-700">
                      Q4 sustainability report due in 15 days
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* System Status */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Zap className="w-5 h-5 mr-2 text-yellow-600" />
                System Status
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Data Sync</span>
                  <span className="text-sm text-green-600 font-medium">Online</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">AI Services</span>
                  <span className="text-sm text-green-600 font-medium">Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">API Status</span>
                  <span className="text-sm text-green-600 font-medium">Healthy</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}
